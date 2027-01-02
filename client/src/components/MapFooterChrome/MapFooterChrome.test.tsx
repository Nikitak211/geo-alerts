import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { ThemeProvider } from "@mui/material/styles";
import { appTheme } from "../../theme";
import { MapFooterChrome } from "./MapFooterChrome";
import {
  MOBILE_ALERT_FEED_COLLAPSED_CLEARANCE,
  MOBILE_ALERT_FEED_EXPANDED_CLEARANCE,
} from "./layout";

jest.mock("../../features/news/components/NewsStatusNotice", () => ({
  NewsStatusNotice: () => (
    <div role="status">News is temporarily unavailable</div>
  ),
}));

function renderChrome(mobileAlertsExpanded: boolean) {
  return render(
    <ThemeProvider theme={appTheme}>
      <MapFooterChrome mobileAlertsExpanded={mobileAlertsExpanded} />
    </ThemeProvider>,
  );
}

it("keeps Terms links and the news notice in one footer stack", () => {
  renderChrome(false);

  const footer = screen.getByTestId("map-footer-chrome");
  expect(footer).toContainElement(
    screen.getByRole("navigation", { name: /site information/i }),
  );
  expect(footer).toContainElement(screen.getByRole("status"));
  expect(screen.getByRole("link", { name: /terms/i })).toBeVisible();
});

it("sits the footer above the collapsed mobile alert bar", () => {
  renderChrome(false);

  expect(screen.getByTestId("map-footer-chrome")).toHaveStyle({
    bottom: MOBILE_ALERT_FEED_COLLAPSED_CLEARANCE,
  });
});

it("moves the footer above the opened mobile alert sheet", () => {
  renderChrome(true);

  expect(screen.getByTestId("map-footer-chrome")).toHaveStyle({
    bottom: MOBILE_ALERT_FEED_EXPANDED_CLEARANCE,
  });
});
