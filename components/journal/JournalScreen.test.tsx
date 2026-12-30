import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react-native";

import { useDayStore } from "@/stores/dayStore";
import { useJournalStore } from "@/stores/journalStore";
import { ThemeProvider } from "@/theme/ThemeProvider";

import { JournalScreen, PAST_ENTRIES_PAGE } from "./JournalScreen";

jest.mock("@/services/journal/storage", () => ({
  journalStorage: {
    getItem: async () => null,
    setItem: async () => undefined,
    removeItem: async () => undefined,
  },
}));
jest.mock("@/hooks/useDayScores", () => ({ useDayScores: () => ({}) }));
jest.mock("lucide-react-native", () => {
  const icon = () => null;
  return new Proxy({}, { get: () => icon });
});
jest.mock("react-native-reanimated", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require("react-native");
  return {
    __esModule: true,
    default: { View, createAnimatedComponent: (c: unknown) => c },
    Easing: {
      out: () => undefined,
      cubic: undefined,
      inOut: () => undefined,
      ease: undefined,
    },
    useSharedValue: (value: unknown) => ({ value }),
    useAnimatedProps: () => ({}),
    useAnimatedStyle: () => ({}),
    withRepeat: (value: unknown) => value,
    withTiming: (value: unknown) => value,
  };
});
jest.mock("expo-haptics", () => ({
  selectionAsync: jest.fn(),
  impactAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: "light" },
}));

const entry = (date: string) => ({
  date,
  mood: 4 as const,
  energy: 3 as const,
  tags: [],
  note: "",
  updatedAt: "2026-11-18T08:00:00.000Z",
});

let client: QueryClient;

async function renderJournal() {
  client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  await render(
    <QueryClientProvider client={client}>
      <ThemeProvider>
        <JournalScreen />
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

describe("JournalScreen day navigation", () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 10, 18, 12) });
    useDayStore.setState({ selectedDay: null, todayKey: "2026-11-18" });
    useJournalStore.setState({
      entries: [entry("2026-11-16"), entry("2026-11-14")],
      hydrated: true,
      loadFailed: false,
    });
  });
  afterEach(async () => {
    await cleanup();
    client.clear();
    jest.useRealTimers();
  });

  it("marks the entry for the chosen past day", async () => {
    useDayStore.setState({ selectedDay: "2026-11-16" });
    await renderJournal();
    expect(
      screen.getByTestId("journal-entry-2026-11-16").props.accessibilityState,
    ).toEqual({ selected: true });
    expect(
      screen.getByTestId("journal-entry-2026-11-14").props.accessibilityState,
    ).toEqual({ selected: false });
  });

  it("marks nothing on today or a day without an entry", async () => {
    useDayStore.setState({ selectedDay: "2026-11-15" });
    await renderJournal();
    expect(
      screen.getByTestId("journal-entry-2026-11-16").props.accessibilityState,
    ).toEqual({ selected: false });
  });
});

describe("JournalScreen past entries", () => {
  // 70 past days, newest first like the store keeps them.
  const many = Array.from({ length: 70 }, (_, index) => {
    const day = new Date(2026, 10, 17 - index);
    const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    return entry(key);
  });

  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 10, 18, 12) });
    useDayStore.setState({ selectedDay: null, todayKey: "2026-11-18" });
    useJournalStore.setState({
      entries: many,
      hydrated: true,
      loadFailed: false,
    });
  });
  afterEach(async () => {
    await cleanup();
    client.clear();
    jest.useRealTimers();
  });

  const shown = () => screen.queryAllByTestId(/^journal-entry-/).length;

  it("shows the newest page and adds a page per tap", async () => {
    await renderJournal();
    expect(shown()).toBe(PAST_ENTRIES_PAGE);
    expect(screen.getByText("70 entries")).toBeTruthy();

    await fireEvent.press(screen.getByText("Show 30 more · 40 left"));
    expect(shown()).toBe(60);

    await fireEvent.press(screen.getByText("Show 10 more entries"));
    expect(shown()).toBe(70);
    expect(screen.queryByText(/Show \d+ more/)).toBeNull();
  });

  it("shows far enough to reach a chosen day further back", async () => {
    useDayStore.setState({ selectedDay: many[44]!.date });
    await renderJournal();
    expect(shown()).toBe(45);
    expect(
      screen.getByTestId(`journal-entry-${many[44]!.date}`).props
        .accessibilityState,
    ).toEqual({ selected: true });
  });
});
