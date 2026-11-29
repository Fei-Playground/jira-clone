import { describe, expect, it } from "vitest";
import { formatDateTime } from "./formatDateTime";

describe("formatDateTime", () => {
  it("formats a timestamp as date · time", () => {
    const timestamp = new Date(2025, 1, 3, 14, 5).getTime();

    expect(formatDateTime(timestamp)).toBe("03 Feb 2025 · 14:05");
  });

  it("pads the day and uses a 24-hour clock", () => {
    expect(formatDateTime(new Date(2022, 4, 3, 9, 5).getTime())).toBe("03 May 2022 · 09:05");
    expect(formatDateTime(new Date(2022, 11, 31, 0, 0).getTime())).toBe("31 Dec 2022 · 00:00");
  });

  it("always renders the same format", () => {
    expect(formatDateTime(Date.now())).toMatch(/^\d{2} [A-Z][a-z]{2} \d{4} · \d{2}:\d{2}$/);
  });
});
