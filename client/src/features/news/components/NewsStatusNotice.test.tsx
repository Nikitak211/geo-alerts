import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { newsNoticeText, NewsStatusNotice } from "./NewsStatusNotice";

const base = { available: true, count: 5, source: "gdelt", updatedAt: "2026-10-12T06:00:00Z", stale: false, lastError: null };

test("no notice when news is live from GDELT", () => {
  expect(newsNoticeText(base, false)).toBeNull();
});

test("unavailable when nothing cached or the status call fails", () => {
  expect(newsNoticeText({ ...base, available: false, count: 0 }, false)?.en).toMatch(/unavailable/);
  expect(newsNoticeText(null, true)?.en).toMatch(/unavailable/);
});

test("stale and fallback notices", () => {
  expect(newsNoticeText({ ...base, stale: true }, false)?.en).toMatch(/saved news from 09:00/);
  expect(newsNoticeText({ ...base, source: "rss" }, false)?.en).toMatch(/backup source/);
});

test("renders the unavailable notice after the status request fails", async () => {
  jest.useFakeTimers();
  const fetchMock = jest.fn().mockRejectedValue(new Error("offline"));
  global.fetch = fetchMock as unknown as typeof fetch;

  render(<NewsStatusNotice />);
  expect(screen.queryByRole("status")).not.toBeInTheDocument();

  jest.advanceTimersByTime(4000);
  await Promise.resolve();
  await Promise.resolve();

  expect(await screen.findByRole("status")).toHaveTextContent(
    /News is temporarily unavailable/,
  );
  jest.useRealTimers();
});
