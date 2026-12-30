import { fromDayKey, shiftDayKey, toDayKey } from "@/services/journal";

import {
  clearSignalHistory,
  forgetRecentSignals,
  readSignalHistories,
  RECENT_SIGNAL_TTL_MS,
} from "./signalHistory";
import type { BiomarkerKind, HealthProvider, HealthSample } from "./types";

const NOW = new Date(2026, 11, 29, 17, 30);
const TODAY = toDayKey(NOW);

/** A provider whose history has one value per day, at local midnight. */
function fakeProvider() {
  const getBiomarkerHistory = jest.fn(
    async (kind: BiomarkerKind, since: Date, until?: Date) => {
      const samples: HealthSample[] = [];
      for (
        let day = toDayKey(since);
        day <= toDayKey(until ?? NOW);
        day = shiftDayKey(day, 1)
      )
        samples.push({
          value: Number(day.slice(-2)),
          unit: kind === "hrv" ? "ms" : "bpm",
          timestamp: fromDayKey(day).toISOString(),
        });
      return samples;
    },
  );
  return {
    provider: { getBiomarkerHistory } as unknown as HealthProvider,
    calls: getBiomarkerHistory,
  };
}

const at = (key: string) => fromDayKey(key);
const later = (ms: number) => new Date(NOW.getTime() + ms);

beforeEach(() => clearSignalHistory());

describe("readSignalHistories", () => {
  it("returns each day from `days` before the anchor through the anchor day", async () => {
    const { provider } = fakeProvider();
    const histories = await readSignalHistories(provider, 3, NOW, NOW);
    expect(histories.hrv.map((s) => toDayKey(new Date(s.timestamp)))).toEqual([
      shiftDayKey(TODAY, -3),
      shiftDayKey(TODAY, -2),
      shiftDayKey(TODAY, -1),
      TODAY,
    ]);
    expect(histories.restingHeartRate).toHaveLength(4);
    expect(histories.respiratoryRate).toHaveLength(4);
  });

  it("reads Health once per signal and reuses the days for overlapping ranges", async () => {
    const { provider, calls } = fakeProvider();
    await readSignalHistories(provider, 31, NOW, NOW);
    expect(calls).toHaveBeenCalledTimes(3);

    // The same range again, and a past day inside what was read.
    await readSignalHistories(provider, 31, NOW, NOW);
    await readSignalHistories(provider, 10, at(shiftDayKey(TODAY, -5)), NOW);
    expect(calls).toHaveBeenCalledTimes(3);
  });

  it("browses five past days without going back to Health", async () => {
    const { provider, calls } = fakeProvider();
    // Home today, then the dashboard for each of the five days before it.
    await readSignalHistories(provider, 31, NOW, NOW);
    for (let back = 1; back <= 5; back += 1)
      await readSignalHistories(
        provider,
        31,
        at(shiftDayKey(TODAY, -back)),
        NOW,
      );
    expect(calls).toHaveBeenCalledTimes(3);
  });

  it("reads only the missing older days when a range grows", async () => {
    const { provider, calls } = fakeProvider();
    await readSignalHistories(provider, 31, NOW, NOW);
    calls.mockClear();
    // The 14-day history needs 45 days; the first read already went 14 further back.
    await readSignalHistories(provider, 60, NOW, NOW);
    expect(calls).toHaveBeenCalledTimes(3);
    const [, since, until] = calls.mock.calls[0]!;
    expect(toDayKey(since)).toBe(shiftDayKey(TODAY, -74));
    expect(toDayKey(until!)).toBe(shiftDayKey(TODAY, -46));
  });

  it("re-reads only today and the last 2 days once they are 5 minutes old", async () => {
    const { provider, calls } = fakeProvider();
    await readSignalHistories(provider, 31, NOW, NOW);
    calls.mockClear();

    await readSignalHistories(provider, 31, NOW, later(RECENT_SIGNAL_TTL_MS - 1));
    expect(calls).not.toHaveBeenCalled();

    const next = later(RECENT_SIGNAL_TTL_MS);
    await readSignalHistories(provider, 31, NOW, next);
    expect(calls).toHaveBeenCalledTimes(3);
    const [, since, until] = calls.mock.calls[0]!;
    expect(toDayKey(since)).toBe(shiftDayKey(TODAY, -2));
    expect(until!.getTime()).toBe(next.getTime());
  });

  it("goes back to Health for recent days after a refresh", async () => {
    const { provider, calls } = fakeProvider();
    await readSignalHistories(provider, 31, NOW, NOW);
    calls.mockClear();
    forgetRecentSignals(NOW);
    await readSignalHistories(provider, 31, NOW, NOW);
    expect(calls).toHaveBeenCalledTimes(3);
    expect(toDayKey(calls.mock.calls[0]![1])).toBe(shiftDayKey(TODAY, -2));
  });

  it("leaves a failed signal empty and tries it again next time", async () => {
    const { provider, calls } = fakeProvider();
    const real = calls.getMockImplementation()!;
    calls.mockImplementation(async (kind, since, until) => {
      if (kind === "hrv") throw new Error("denied");
      return real(kind, since, until);
    });
    const first = await readSignalHistories(provider, 3, NOW, NOW);
    expect(first.hrv).toEqual([]);
    expect(first.restingHeartRate).toHaveLength(4);

    calls.mockImplementation(real);
    calls.mockClear();
    const second = await readSignalHistories(provider, 3, NOW, NOW);
    expect(calls).toHaveBeenCalledTimes(1);
    expect(second.hrv).toHaveLength(4);
  });

  it("shares one request when two screens ask at once", async () => {
    const { provider, calls } = fakeProvider();
    await Promise.all([
      readSignalHistories(provider, 31, NOW, NOW),
      readSignalHistories(provider, 31, NOW, NOW),
    ]);
    expect(calls).toHaveBeenCalledTimes(3);
  });

  it("keeps each provider's days apart", async () => {
    const a = fakeProvider();
    const b = fakeProvider();
    await readSignalHistories(a.provider, 31, NOW, NOW);
    await readSignalHistories(b.provider, 31, NOW, NOW);
    expect(a.calls).toHaveBeenCalledTimes(3);
    expect(b.calls).toHaveBeenCalledTimes(3);
  });
});
