import { cleanup, render, screen } from "@testing-library/react-native";

import type { TagComparison } from "@/services/metrics/tagInsights";
import { ThemeProvider } from "@/theme/ThemeProvider";

import { TagInsightsSection } from "./TagInsights";

const metric = (difference: number | null, taggedDays = 4) => ({
  taggedDays,
  untaggedDays: 10,
  difference,
});

const comparisons: TagComparison[] = [
  { tag: "alcohol", loggedDays: 6, recovery: metric(-12.4), sleep: metric(-8) },
  { tag: "caffeine", loggedDays: 9, recovery: metric(1.2), sleep: metric(-2) },
  {
    tag: "sauna",
    loggedDays: 2,
    recovery: metric(null, 2),
    sleep: metric(null, 2),
  },
];

afterEach(async () => {
  await cleanup();
});

const renderSection = async (items: TagComparison[]) =>
  await render(
    <ThemeProvider>
      <TagInsightsSection comparisons={items} loading={false} />
    </ThemeProvider>,
  );

it("shows each tag's next-morning difference", async () => {
  await renderSection(comparisons);
  expect(screen.getByText("What your tags do")).toBeTruthy();
  expect(screen.getByText("−12")).toBeTruthy();
  expect(screen.getByText("−8")).toBeTruthy();
  expect(screen.getByText("No clear effect")).toBeTruthy();
  expect(screen.getByText("2 of 3 mornings")).toBeTruthy();
  expect(
    screen.getByLabelText(
      "Alcohol, 6 days: next morning recovery 12 lower, sleep 8 lower",
    ),
  ).toBeTruthy();
});

it("explains how to start when no tags are logged", async () => {
  await renderSection([]);
  expect(screen.getByText("No tags yet")).toBeTruthy();
});
