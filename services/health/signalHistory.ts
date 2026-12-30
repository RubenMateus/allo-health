import { fromDayKey, shiftDayKey, toDayKey } from "@/services/journal";
import { BASELINE_DAYS, type SignalKind } from "@/services/metrics/daily";

import type { HealthProvider, HealthSample } from "./types";

const SIGNALS: SignalKind[] = ["hrv", "restingHeartRate", "respiratoryRate"];

/** Today and this many days before it can still change (watches sync late). */
export const RECENT_SIGNAL_DAYS = 2;
/**
 * Extra days read before the start of a request, so stepping back through past
 * days (each needs one more day of baseline) doesn't go back to Health each time.
 */
export const SIGNAL_LOOKBACK_DAYS = 14;
/** How long a recent day's values are reused before Health is read again. */
export const RECENT_SIGNAL_TTL_MS = 5 * 60_000;

type KindCache = {
  /** Daily values by local day key. */
  samples: Map<string, HealthSample[]>;
  /** When each day was last read, in ms. A day read with no values is still marked. */
  readAt: Map<string, number>;
};
type ProviderCache = Record<SignalKind, KindCache> & {
  /** Reads under way, so two screens asking at once share one request. */
  inFlight: Map<string, Promise<HealthSample[]>>;
};

// In memory only, for this app session: nothing here is stored or sent anywhere.
const caches = new Map<HealthProvider, ProviderCache>();

function cacheFor(provider: HealthProvider): ProviderCache {
  let cache = caches.get(provider);
  if (!cache) {
    cache = {
      ...Object.fromEntries(
        SIGNALS.map((kind) => [
          kind,
          { samples: new Map(), readAt: new Map() },
        ]),
      ),
      inFlight: new Map(),
    } as ProviderCache;
    caches.set(provider, cache);
  }
  return cache;
}

function isFresh(cache: KindCache, day: string, today: string, now: number) {
  const readAt = cache.readAt.get(day);
  if (readAt === undefined) return false;
  if (day < shiftDayKey(today, -RECENT_SIGNAL_DAYS)) return true;
  return now - readAt < RECENT_SIGNAL_TTL_MS;
}

async function readRange(
  provider: HealthProvider,
  kind: SignalKind,
  providerCache: ProviderCache,
  from: string,
  to: string,
  now: Date,
) {
  const since = fromDayKey(from);
  const endOfDay = fromDayKey(to);
  endOfDay.setHours(23, 59, 59, 999);
  // No later than now: today's window is still open.
  const until = new Date(Math.min(endOfDay.getTime(), now.getTime()));
  const cache = providerCache[kind];
  const { inFlight } = providerCache;
  const key = `${kind}|${from}|${to}`;
  let request = inFlight.get(key);
  if (!request) {
    request = Promise.resolve()
      .then(() => provider.getBiomarkerHistory(kind, since, until))
      .finally(() => inFlight.delete(key));
    inFlight.set(key, request);
  }
  const samples = await request;
  for (let day = from; day <= to; day = shiftDayKey(day, 1)) {
    cache.samples.delete(day);
    cache.readAt.set(day, now.getTime());
  }
  for (const sample of samples) {
    const day = toDayKey(new Date(sample.timestamp));
    if (day < from || day > to) continue;
    cache.samples.set(day, [...(cache.samples.get(day) ?? []), sample]);
  }
}

/**
 * Daily averages for the recovery signals over the `days` before `anchor`'s day,
 * through the end of that day (or now, for today). The dashboard, the score
 * history and the calendar all ask for overlapping ranges, so values are kept
 * per day and only days not read yet (or recent days older than
 * `RECENT_SIGNAL_TTL_MS`) are read from Health, in one request per signal.
 * A history that can't be read leaves that signal on its fixed baseline.
 */
export async function readSignalHistories(
  provider: HealthProvider,
  days = BASELINE_DAYS + 1,
  anchor: Date = new Date(),
  now: Date = new Date(),
): Promise<Record<SignalKind, HealthSample[]>> {
  const today = toDayKey(now);
  const last = toDayKey(anchor) < today ? toDayKey(anchor) : today;
  const first = shiftDayKey(toDayKey(anchor), -days);
  const cache = cacheFor(provider);

  const results = await Promise.allSettled(
    SIGNALS.map(async (kind) => {
      const kindCache = cache[kind];
      let missingFrom: string | null = null;
      let missingTo: string | null = null;
      for (let day = first; day <= last; day = shiftDayKey(day, 1)) {
        if (isFresh(kindCache, day, today, now.getTime())) continue;
        missingFrom ??= day;
        missingTo = day;
      }
      if (missingFrom && missingTo) {
        // Reading older days at the start costs the same single request.
        if (missingFrom === first) {
          missingFrom = shiftDayKey(first, -SIGNAL_LOOKBACK_DAYS);
          while (
            missingFrom < first &&
            isFresh(kindCache, missingFrom, today, now.getTime())
          )
            missingFrom = shiftDayKey(missingFrom, 1);
        }
        await readRange(provider, kind, cache, missingFrom, missingTo, now);
      }
      const samples: HealthSample[] = [];
      for (let day = first; day <= last; day = shiftDayKey(day, 1))
        samples.push(...(kindCache.samples.get(day) ?? []));
      return samples;
    }),
  );
  return Object.fromEntries(
    SIGNALS.map((kind, index) => {
      const result = results[index];
      return [kind, result?.status === "fulfilled" ? result.value : []];
    }),
  ) as Record<SignalKind, HealthSample[]>;
}

/** Makes the next read go back to Health for today and the recent days (pull to refresh, Sync). */
export function forgetRecentSignals(now: Date = new Date()) {
  const from = shiftDayKey(toDayKey(now), -RECENT_SIGNAL_DAYS);
  for (const cache of caches.values())
    for (const kind of SIGNALS)
      for (const day of [...cache[kind].readAt.keys()])
        if (day >= from) cache[kind].readAt.delete(day);
}

/** Drops everything read so far, for when the health source or its access changes. */
export function clearSignalHistory() {
  caches.clear();
}
