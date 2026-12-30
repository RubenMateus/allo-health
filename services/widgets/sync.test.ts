import { pushWidget } from "./sync";

type Props = { value: number };
const timeline = [
  { date: new Date(2026, 11, 30, 8), props: { value: 1 } },
  { date: new Date(2026, 11, 31), props: { value: 0 } },
];

const fakeWidget = () => ({
  updateSnapshot: jest.fn<void, [Props]>(),
  updateTimeline: jest.fn<void, [typeof timeline]>(),
});

describe("pushWidget", () => {
  it("hands iOS the whole timeline", () => {
    const widget = fakeWidget();
    pushWidget(widget, timeline, "ios");
    expect(widget.updateTimeline).toHaveBeenCalledWith(timeline);
    expect(widget.updateSnapshot).not.toHaveBeenCalled();
  });

  it("hands Android today's props only", () => {
    const widget = fakeWidget();
    pushWidget(widget, timeline, "android");
    expect(widget.updateSnapshot).toHaveBeenCalledWith({ value: 1 });
    expect(widget.updateTimeline).not.toHaveBeenCalled();
  });

  it("does nothing without widgets (web)", () => {
    expect(() => pushWidget<Props>(null, timeline, "web")).not.toThrow();
  });

  it("never throws when the widget fails", () => {
    const widget = fakeWidget();
    widget.updateTimeline.mockImplementation(() => {
      throw new Error("no app group");
    });
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    expect(() => pushWidget(widget, timeline, "ios")).not.toThrow();
    warn.mockRestore();
  });
});
