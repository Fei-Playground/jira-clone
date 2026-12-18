// @vitest-environment node
import { describe, expect, it } from "vitest";
import { formatDueDateInput, formatDueDateLabel, parseDueDateInput } from "./due-date";

// A fixed "now" so the labels are checked against known days.
const today = Date.UTC(2026, 11, 18, 15, 30);
const dayFromToday = (days: number): number => Date.UTC(2026, 11, 18 + days);

describe("formatDueDateLabel", () => {
  it("says Overdue for a due date before today", () => {
    expect(formatDueDateLabel(dayFromToday(-1), today)).toBe("Overdue");
    expect(formatDueDateLabel(dayFromToday(-30), today)).toBe("Overdue");
  });

  it("says Due today for a due date on today", () => {
    expect(formatDueDateLabel(dayFromToday(0), today)).toBe("Due today");
  });

  it("says Due tomorrow for a due date tomorrow", () => {
    expect(formatDueDateLabel(dayFromToday(1), today)).toBe("Due tomorrow");
  });

  it("says Due in N days for a later due date", () => {
    expect(formatDueDateLabel(dayFromToday(2), today)).toBe("Due in 2 days");
    expect(formatDueDateLabel(dayFromToday(4), today)).toBe("Due in 4 days");
    expect(formatDueDateLabel(dayFromToday(12), today)).toBe("Due in 12 days");
  });

  it("still says Due today later on the same day", () => {
    const lateToday = Date.UTC(2026, 11, 18, 23, 59);

    expect(formatDueDateLabel(dayFromToday(0), lateToday)).toBe("Due today");
  });
});

describe("due date and the panel's date field", () => {
  it("shows a stored due date as the date field's value", () => {
    expect(formatDueDateInput(dayFromToday(4))).toBe("2026-12-22");
  });

  it("leaves the date field empty when the issue has no due date", () => {
    expect(formatDueDateInput(undefined)).toBe("");
  });

  it("reads the date field's value back as the same day", () => {
    const parsed = parseDueDateInput("2026-12-22");

    expect(parsed).toBeDefined();
    expect(formatDueDateInput(parsed)).toBe("2026-12-22");
  });

  it("treats an empty or impossible date as no due date", () => {
    expect(parseDueDateInput("")).toBeUndefined();
    expect(parseDueDateInput("2026-02-30")).toBeUndefined();
    expect(parseDueDateInput(null)).toBeUndefined();
  });
});
