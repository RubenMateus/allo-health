import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react-native";

import { pickBackupFile, shareBackupFile } from "@/services/backup/file";
import { useJournalStore } from "@/stores/journalStore";
import { useProfileStore } from "@/stores/profileStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { ThemeProvider } from "@/theme/ThemeProvider";

import { BackupCard } from "./BackupCard";

const mockScores = new Map<string, string>();

jest.mock("@/services/backup/file", () => ({
  shareBackupFile: jest.fn(async () => undefined),
  pickBackupFile: jest.fn(),
}));
jest.mock("@/services/scores/storage", () => ({
  scoreStorage: {
    getItem: async (key: string) => mockScores.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      mockScores.set(key, value);
    },
  },
}));
jest.mock("@/services/journal/storage", () => ({
  journalStorage: {
    getItem: async () => null,
    setItem: async () => undefined,
    removeItem: async () => undefined,
  },
}));
jest.mock("@/services/profile/storage", () => ({
  profileStorage: {
    getItem: async () => null,
    setItem: async () => undefined,
    removeItem: async () => undefined,
  },
}));
jest.mock("@/services/settings/storage", () => ({
  settingsStorage: {
    getItem: () => null,
    setItem: () => undefined,
    removeItem: () => undefined,
  },
}));
jest.mock("lucide-react-native", () => {
  const icon = () => null;
  return new Proxy({}, { get: () => icon });
});
jest.mock("expo-haptics", () => ({
  selectionAsync: jest.fn(),
  impactAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: "light" },
}));

const entry = (date: string, updatedAt: string, mood = 4) => ({
  date,
  mood: mood as 4,
  energy: 3 as const,
  tags: [],
  note: "",
  updatedAt,
});

const score = (date: string) => ({
  date,
  strain: 8,
  recovery: 62,
  sleepScore: 71,
  strainBreakdown: null,
  recoveryInputs: {},
  energy: null,
  computedAt: "2026-12-01T06:00:00.000Z",
});

const NOW = new Date(2026, 11, 30, 9, 15);
let client: QueryClient;

async function renderCard() {
  client = new QueryClient();
  await render(
    <QueryClientProvider client={client}>
      <ThemeProvider>
        <BackupCard />
      </ThemeProvider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  jest.useFakeTimers({ now: NOW });
  mockScores.clear();
  useJournalStore.setState({
    entries: [entry("2026-12-29", "2026-12-29T21:00:00.000Z")],
    hydrated: true,
    loadFailed: false,
  });
  useProfileStore.setState({ birthDate: null, sex: null, hydrated: true });
  useSettingsStore.setState({ lastBackupAt: null });
});
afterEach(async () => {
  await cleanup();
  client.clear();
  jest.useRealTimers();
  jest.clearAllMocks();
});

it("exports journal, scores and profile to one file", async () => {
  mockScores.set("days", JSON.stringify({ "2026-12-01": score("2026-12-01") }));
  useProfileStore.setState({ birthDate: "1990-05-04", sex: "male" });
  await renderCard();

  await act(async () => fireEvent.press(screen.getByText("Export backup")));

  expect(shareBackupFile).toHaveBeenCalledTimes(1);
  const [name, contents] = jest.mocked(shareBackupFile).mock.calls[0]!;
  expect(name).toBe("allo-health-backup-2026-12-30.json");
  expect(JSON.parse(contents)).toMatchObject({
    app: "allo-health",
    journal: [{ date: "2026-12-29" }],
    scores: { "2026-12-01": { strain: 8 } },
    profile: { birthDate: "1990-05-04", sex: "male" },
  });
  expect(useSettingsStore.getState().lastBackupAt).toBe(NOW.toISOString());
});

it("shows what a backup holds, then restores it on confirm", async () => {
  jest.mocked(pickBackupFile).mockResolvedValue(
    JSON.stringify({
      app: "allo-health",
      version: 1,
      exportedAt: "2026-12-20T09:00:00.000Z",
      journal: [
        entry("2026-12-29", "2026-12-29T08:00:00.000Z", 1),
        entry("2026-12-18", "2026-12-18T20:00:00.000Z"),
      ],
      scores: { "2026-12-10": score("2026-12-10") },
      profile: { birthDate: "1990-05-04", sex: "male" },
    }),
  );
  await renderCard();

  await act(async () => fireEvent.press(screen.getByText("Restore from file")));
  expect(
    screen.getByText("2 journal entries · 1 day of scores · age and sex"),
  ).toBeTruthy();
  expect(useJournalStore.getState().entries).toHaveLength(1);

  await act(async () => fireEvent.press(screen.getByText("Restore")));

  expect(
    screen.getByText(
      "Restored 1 journal entry, 1 day of scores and your age and sex.",
    ),
  ).toBeTruthy();
  // The newer check-in on the phone is kept.
  expect(
    useJournalStore.getState().entries.map((e) => [e.date, e.mood]),
  ).toEqual([
    ["2026-12-29", 4],
    ["2026-12-18", 4],
  ]);
  expect(JSON.parse(mockScores.get("days")!)).toHaveProperty("2026-12-10");
  expect(useProfileStore.getState()).toMatchObject({
    birthDate: "1990-05-04",
    sex: "male",
  });
});

it("explains a file that isn't a backup and changes nothing", async () => {
  jest.mocked(pickBackupFile).mockResolvedValue('{"hello":"world"}');
  await renderCard();

  await act(async () => fireEvent.press(screen.getByText("Restore from file")));

  expect(
    screen.getByText("That file isn't an Allo Health backup."),
  ).toBeTruthy();
  expect(useJournalStore.getState().entries).toHaveLength(1);
});

it("does nothing when the picker is closed", async () => {
  jest.mocked(pickBackupFile).mockResolvedValue(null);
  await renderCard();

  await act(async () => fireEvent.press(screen.getByText("Restore from file")));

  expect(screen.getByText("Export backup")).toBeTruthy();
  expect(screen.queryByText("Restore")).toBeNull();
});
