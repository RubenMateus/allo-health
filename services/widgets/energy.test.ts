import type { DailyScore } from "@/services/metrics/daily";

import {
  EMPTY_ENERGY_WIDGET,
  energyWidgetProps,
  energyWidgetTimeline,
} from "./energy";

const now = new Date(2026, 11, 30, 14, 5);
const today = (energy: DailyScore["energy"]) =>
  ({ date: "2026-12-30", energy }) as DailyScore;

describe("energyWidgetProps", () => {
  it("rounds the balance and describes the last charge", () => {
    const props = energyWidgetProps(
      today({
        hourly: [],
        charged: 52.4,
        drained: 37.6,
        close: 63.7,
        lastCharged: {
          at: new Date(2026, 11, 30, 7, 10).toISOString(),
          value: 84.2,
        },
      }),
      "apple",
      now,
    );
    expect(props).toMatchObject({ energy: 64, charged: 52, drained: 38 });
    expect(props.lastCharged).toMatch(/^Last charged to 84% at .*7.*10/);
    expect(props.footer).toMatch(/^Updated /);
  });

  it("stays empty without stress readings", () => {
    const props = energyWidgetProps(today(null), "health-connect", now);
    expect(props).toMatchObject({
      energy: null,
      charged: null,
      drained: null,
      lastCharged: null,
    });
  });

  it("labels sample data", () => {
    expect(energyWidgetProps(today(null), "mock", now).footer).toBe(
      "Sample data",
    );
  });

  it("clears at midnight", () => {
    const props = energyWidgetProps(today(null), "apple", now);
    const [, reset] = energyWidgetTimeline(props, now);
    expect(reset).toEqual({
      date: new Date(2026, 11, 31),
      props: EMPTY_ENERGY_WIDGET,
    });
  });
});
