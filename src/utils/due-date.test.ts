import { describe, expect, it } from "vitest";
import { formatDueDate, parseDueDateInputValue, toDueDateInputValue } from "@utils/due-date";

describe("parseDueDateInputValue", () => {
  it("reads a date input value as midnight UTC of that day", () => {
    expect(parseDueDateInputValue("2024-01-15")).toBe(Date.UTC(2024, 0, 15));
    expect(parseDueDateInputValue("2026-12-05")).toBe(Date.UTC(2026, 11, 5));
  });

  it("accepts a leap day", () => {
    expect(parseDueDateInputValue("2024-02-29")).toBe(Date.UTC(2024, 1, 29));
  });

  it("is undefined for an empty value", () => {
    expect(parseDueDateInputValue("")).toBeUndefined();
    expect(parseDueDateInputValue(null)).toBeUndefined();
  });

  it("is undefined for a value that is not a date", () => {
    expect(parseDueDateInputValue("not-a-date")).toBeUndefined();
    expect(parseDueDateInputValue("2024-01-15T10:00")).toBeUndefined();
    expect(parseDueDateInputValue("15/01/2024")).toBeUndefined();
  });

  it("refuses a day that does not exist rather than rolling it into the next month", () => {
    expect(parseDueDateInputValue("2024-02-30")).toBeUndefined();
    expect(parseDueDateInputValue("2023-02-29")).toBeUndefined();
    expect(parseDueDateInputValue("2024-04-31")).toBeUndefined();
    expect(parseDueDateInputValue("2026-13-45")).toBeUndefined();
  });
});

describe("toDueDateInputValue", () => {
  it("writes the value a date input expects, zero-padded", () => {
    expect(toDueDateInputValue(Date.UTC(2024, 0, 5))).toBe("2024-01-05");
    expect(toDueDateInputValue(Date.UTC(2026, 11, 25))).toBe("2026-12-25");
  });

  it("reads back the same day it was given", () => {
    for (const value of ["2024-01-15", "2026-12-05", "2024-02-29"]) {
      expect(toDueDateInputValue(parseDueDateInputValue(value)!)).toBe(value);
    }
  });
});

describe("formatDueDate", () => {
  it("prints the stored day, not a day either side of it", () => {
    expect(formatDueDate(Date.UTC(2024, 0, 15))).toBe("Jan 15, 2024");
    expect(formatDueDate(Date.UTC(2026, 11, 5))).toBe("Dec 05, 2026");
    expect(formatDueDate(Date.UTC(2026, 10, 30))).toBe("Nov 30, 2026");
  });

  it("prints the day that was saved from a date input", () => {
    const saved = parseDueDateInputValue("2026-12-03")!;

    expect(formatDueDate(saved)).toBe("Dec 03, 2026");
    expect(toDueDateInputValue(saved)).toBe("2026-12-03");
  });
});
