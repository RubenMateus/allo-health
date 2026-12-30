import type { DailyScore } from "@/services/metrics/daily";

import { nextMidnight } from "./common";
import {
  EMPTY_RINGS_WIDGET,
  ringsWidgetProps,
  ringsWidgetTimeline,
} from "./rings";

const score = (overrides: Partial<DailyScore> = {}): DailyScore => ({
  date: "2026-12-30",
  strain: 8.437,
  recovery: 71.6,
  sleepScore: 84.2,
  strainBreakdown: null,
  recoveryInputs: {
    hrv: null,
    restingHeartRate: null,
    respiratoryRate: null,
    sleepScore: null,
  } as unknown as DailyScore["recoveryInputs"],
  energy: null,
  computedAt: "2026-12-30T07:00:00.000Z",
  ...overrides,
});

const now = new Date(2026, 11, 30, 7, 42);

describe("ringsWidgetProps", () => {
  it("rounds scores and words their status", () => {
    const props = ringsWidgetProps(score(), "apple", now);
    expect(props).toMatchObject({
      recovery: 72,
      strain: 8.4,
      sleep: 84,
      recoveryStatus: "Moderate",
      strainStatus: "Low",
      sleepStatus: "Optimal",
      sample: false,
    });
    expect(props.footer).toMatch(/^Updated .*7.*42/);
  });

  it("keeps missing scores empty", () => {
    const props = ringsWidgetProps(
      score({ strain: null, recovery: null, sleepScore: null }),
      "health-connect",
      now,
    );
    expect(props).toMatchObject({
      recovery: null,
      strain: null,
      sleep: null,
      recoveryStatus: "No data",
      strainStatus: "No data",
      sleepStatus: "No data",
    });
  });

  it("labels sample data instead of an update time", () => {
    const props = ringsWidgetProps(score(), "mock", now);
    expect(props.sample).toBe(true);
    expect(props.footer).toBe("Sample data");
  });

  it("carries both theme palettes", () => {
    const { colors } = ringsWidgetProps(score(), "apple", now);
    expect(colors.dark.canvas).not.toBe(colors.light.canvas);
    expect(colors.dark.recovery).toMatch(/^#/);
  });
});

describe("ringsWidgetTimeline", () => {
  it("blanks the rings at the next local midnight", () => {
    const props = ringsWidgetProps(score(), "apple", now);
    const [first, second] = ringsWidgetTimeline(props, now);
    expect(first).toEqual({ date: now, props });
    expect(second!.date).toEqual(new Date(2026, 11, 31, 0, 0));
    expect(second!.props).toBe(EMPTY_RINGS_WIDGET);
  });

  it("rolls over month and year ends", () => {
    expect(nextMidnight(new Date(2026, 11, 31, 23, 59))).toEqual(
      new Date(2027, 0, 1),
    );
  });
});
