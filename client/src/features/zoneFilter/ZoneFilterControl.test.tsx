import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { appTheme } from "../../theme";
import { ZoneFilterProvider, useZoneFilter } from "./ZoneFilterContext";
import { ZoneFilterControl } from "./ZoneFilterControl";
import { ZONE_FILTER_STORAGE_KEY } from "./zoneFilter";

const cities = [
  { id: 0, name: "בחר הכל", value: "all" },
  ...Array.from({ length: 14 }, (_, i) => ({
    id: i + 1,
    name: "חיפה - אזור " + (i + 1),
    value: "x",
  })),
  { id: 100, name: "קריית שמונה", value: "קריית שמונה" },
  { id: 101, name: "מטולה", value: "מטולה" },
];

beforeEach(() => {
  window.sessionStorage.clear();
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => cities,
  }) as unknown as typeof fetch;
});

function SavedProbe() {
  const { saved } = useZoneFilter();
  return <div data-testid="saved">{saved.join("|")}</div>;
}

function renderControl() {
  return render(
    <ThemeProvider theme={appTheme}>
      <ZoneFilterProvider>
        <ZoneFilterControl />
        <SavedProbe />
      </ZoneFilterProvider>
    </ThemeProvider>,
  );
}

async function openForm() {
  fireEvent.click(screen.getByTestId("zone-filter-button"));
  await screen.findByTestId("zone-filter-form");
  await waitFor(() =>
    expect(within(screen.getByTestId("zone-filter-list")).getAllByRole("checkbox").length).toBeGreaterThan(10),
  );
}

function check(name: string) {
  fireEvent.click(screen.getByRole("checkbox", { name }));
}

const saved = () => screen.getByTestId("saved").textContent;

it("lists more than 10 places in a scrolling list", async () => {
  renderControl();
  await openForm();
  const list = screen.getByTestId("zone-filter-list");
  expect(within(list).getAllByRole("checkbox")).toHaveLength(16);
  expect(list).toHaveStyle({ overflowY: "auto" });
});

it("filters the list with a Hebrew regex and with an invalid regex", async () => {
  renderControl();
  await openForm();
  const input = screen.getByRole("textbox", { name: "Search places" });
  fireEvent.change(input, { target: { value: "^קריית" } });
  expect(screen.getAllByRole("checkbox")).toHaveLength(1);
  fireEvent.change(input, { target: { value: "(" } });
  expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
  fireEvent.change(input, { target: { value: "" } });
  expect(screen.getAllByRole("checkbox")).toHaveLength(16);
});

it("applies and stores the selection only when Save is pressed", async () => {
  renderControl();
  await openForm();
  check("קריית שמונה");
  check("מטולה");
  expect(saved()).toBe("");
  expect(window.sessionStorage.getItem(ZONE_FILTER_STORAGE_KEY)).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(saved()).toBe("קריית שמונה|מטולה");
  expect(JSON.parse(window.sessionStorage.getItem(ZONE_FILTER_STORAGE_KEY)!)).toEqual([
    "קריית שמונה",
    "מטולה",
  ]);
  expect(screen.getByTestId("zone-filter-button")).toHaveTextContent("Filter by zone (2)");
});

it("discards changes on Close", async () => {
  window.sessionStorage.setItem(ZONE_FILTER_STORAGE_KEY, JSON.stringify(["מטולה"]));
  renderControl();
  await openForm();
  check("קריית שמונה");
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(saved()).toBe("מטולה");
  await openForm();
  expect(screen.getByRole("checkbox", { name: "קריית שמונה" })).not.toBeChecked();
  expect(screen.getByRole("checkbox", { name: "מטולה" })).toBeChecked();
});

it("clears the selection only after Save", async () => {
  window.sessionStorage.setItem(ZONE_FILTER_STORAGE_KEY, JSON.stringify(["מטולה"]));
  renderControl();
  await openForm();
  fireEvent.click(screen.getByRole("button", { name: "Clear selection" }));
  expect(saved()).toBe("מטולה");
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(saved()).toBe("");
  expect(window.sessionStorage.getItem(ZONE_FILTER_STORAGE_KEY)).toBeNull();
  expect(screen.getByTestId("zone-filter-button")).toHaveTextContent(/^Filter by zone$/);
});

it("restores the saved selection from sessionStorage on load", async () => {
  window.sessionStorage.setItem(ZONE_FILTER_STORAGE_KEY, JSON.stringify(["מטולה", "קריית שמונה"]));
  renderControl();
  expect(saved()).toBe("מטולה|קריית שמונה");
  expect(screen.getByTestId("zone-filter-button")).toHaveTextContent("Filter by zone (2)");
});
