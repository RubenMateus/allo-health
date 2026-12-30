import type { DailyScore } from "@/services/metrics/daily";

import { syncRingsWidget } from "./sync";

jest.mock("@/widgets/RingsWidget", () => ({ ringsWidget: null }));

const today = {
  date: "2026-12-30",
  strain: 10,
  recovery: 80,
  sleepScore: 90,
} as DailyScore;
const now = new Date(2026, 11, 30, 8, 0);

const fakeWidget = () => ({
  updateSnapshot: jest.fn(),
  updateTimeline: jest.fn(),
});

describe("syncRingsWidget", () => {
  it("schedules today and a midnight reset on iOS", () => {
    const widget = fakeWidget();
    syncRingsWidget(today, "apple", now, widget, "ios");
    expect(widget.updateTimeline).toHaveBeenCalledTimes(1);
    const entries = widget.updateTimeline.mock.calls[0][0];
    expect(entries).toHaveLength(2);
    expect(entries[0].props.recovery).toBe(80);
    expect(widget.updateSnapshot).not.toHaveBeenCalled();
  });

  it("sets a snapshot on Android", () => {
    const widget = fakeWidget();
    syncRingsWidget(today, "health-connect", now, widget, "android");
    expect(widget.updateSnapshot).toHaveBeenCalledWith(
      expect.objectContaining({ strain: 10, sleep: 90 }),
    );
    expect(widget.updateTimeline).not.toHaveBeenCalled();
  });

  it("does nothing without widgets (web)", () => {
    expect(() =>
      syncRingsWidget(today, "mock", now, null, "web"),
    ).not.toThrow();
  });

  it("never throws when the widget fails", () => {
    const widget = fakeWidget();
    widget.updateTimeline.mockImplementation(() => {
      throw new Error("no app group");
    });
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    expect(() =>
      syncRingsWidget(today, "apple", now, widget, "ios"),
    ).not.toThrow();
    warn.mockRestore();
  });
});
