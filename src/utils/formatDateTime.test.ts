import { describe, expect, it } from "vitest";
import { formatDateTime } from "./formatDateTime";

describe("formatDateTime", () => {
  it("formats a timestamp as time · date", () => {
    const timestamp = new Date(2022, 0, 18, 11, 0).getTime();

    expect(formatDateTime(timestamp)).toBe("11:00 · Jan 18, 2022");
  });

  it("pads the day and uses a 24-hour clock", () => {
    expect(formatDateTime(new Date(2022, 4, 3, 9, 5).getTime())).toBe("09:05 · May 03, 2022");
    expect(formatDateTime(new Date(2022, 11, 31, 0, 0).getTime())).toBe("00:00 · Dec 31, 2022");
  });

  it("always renders the en-US format", () => {
    expect(formatDateTime(Date.now())).toMatch(/^\d{2}:\d{2} · [A-Z][a-z]{2} \d{2}, \d{4}$/);
  });
});
