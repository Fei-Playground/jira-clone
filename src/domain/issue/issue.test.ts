import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  Issue,
  isDueThisWeek,
  isDueToday,
  isOverdue,
  sortByDueDate,
  startOfToday,
} from "@domain/issue";
import { priorityLow } from "@domain/priority";
import { userMock1 } from "@domain/user";

const DAY = 24 * 60 * 60 * 1000;

/**
 * The rules read the reader's own calendar day, so the tests are pinned to
 * local noon: whatever the machine's timezone, the day under test is
 * 29 November 2026, and every boundary below is midnight UTC of it.
 */
const TODAY = Date.UTC(2026, 10, 29);
const NOON = new Date(2026, 10, 29, 12, 0, 0);

const dueIssue = (name: string, dueDate?: number): Issue => ({
  id: name.replace(/[\s:]/g, "-"),
  name,
  reporter: userMock1,
  asignee: userMock1,
  comments: [],
  priority: priorityLow,
  dueDate,
  createdAt: TODAY,
  updatedAt: TODAY,
});

const namesOf = (issues: Issue[]): string[] => issues.map((issue) => issue.name);

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOON);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("startOfToday", () => {
  it("is midnight UTC of the day the reader is in", () => {
    expect(startOfToday()).toBe(TODAY);
  });

  it("holds for the first and the last instant of the day", () => {
    vi.setSystemTime(new Date(2026, 10, 29, 0, 0, 0, 1));
    expect(startOfToday()).toBe(TODAY);

    vi.setSystemTime(new Date(2026, 10, 29, 23, 59, 59, 999));
    expect(startOfToday()).toBe(TODAY);
  });
});

describe("isOverdue", () => {
  it("never calls an issue without a due date overdue", () => {
    expect(isOverdue()).toBe(false);
    expect(isOverdue(undefined)).toBe(false);
  });

  it("calls a due date before today overdue", () => {
    expect(isOverdue(TODAY - DAY)).toBe(true);
    expect(isOverdue(Date.UTC(2024, 0, 15))).toBe(true);
  });

  it("calls a due date one millisecond before today overdue", () => {
    expect(isOverdue(TODAY - 1)).toBe(true);
  });

  it("leaves an issue due today alone", () => {
    expect(isOverdue(TODAY)).toBe(false);
  });

  it("leaves a due date in the future alone", () => {
    expect(isOverdue(TODAY + DAY)).toBe(false);
    expect(isOverdue(Date.UTC(2027, 2, 20))).toBe(false);
  });
});

describe("isDueToday", () => {
  it("never counts an issue without a due date", () => {
    expect(isDueToday()).toBe(false);
    expect(isDueToday(undefined)).toBe(false);
  });

  it("counts the day itself", () => {
    expect(isDueToday(TODAY)).toBe(true);
  });

  it("counts every instant of the day, right up to the last one", () => {
    expect(isDueToday(TODAY + DAY - 1)).toBe(true);
  });

  it("leaves the day before and the day after out", () => {
    expect(isDueToday(TODAY - 1)).toBe(false);
    expect(isDueToday(TODAY + DAY)).toBe(false);
  });

  it("marks one day of the week and no other", () => {
    const window = Array.from({ length: 5 }, (_, index) => TODAY + index * DAY);

    expect(window.filter(isDueToday)).toEqual([TODAY]);
    expect(window.filter(isOverdue)).toEqual([]);
    expect(window.filter(isDueThisWeek)).toEqual(window);
  });
});

describe("isDueThisWeek", () => {
  it("never counts an issue without a due date", () => {
    expect(isDueThisWeek()).toBe(false);
    expect(isDueThisWeek(undefined)).toBe(false);
  });

  it("counts today", () => {
    expect(isDueThisWeek(TODAY)).toBe(true);
  });

  it("counts the sixth day ahead", () => {
    expect(isDueThisWeek(TODAY + 6 * DAY)).toBe(true);
  });

  it("stops at the eighth day", () => {
    expect(isDueThisWeek(TODAY + 7 * DAY)).toBe(false);
    expect(isDueThisWeek(TODAY + 30 * DAY)).toBe(false);
  });

  it("leaves a due date that has already passed out", () => {
    expect(isDueThisWeek(TODAY - DAY)).toBe(false);
    expect(isDueThisWeek(TODAY - 1)).toBe(false);
  });

  it("covers exactly seven days", () => {
    const window = Array.from({ length: 14 }, (_, index) => TODAY + index * DAY);

    expect(window.filter(isDueThisWeek)).toHaveLength(7);
  });
});

describe("sortByDueDate", () => {
  it("orders the issues soonest first", () => {
    const sorted = sortByDueDate([
      dueIssue("Later", TODAY + 5 * DAY),
      dueIssue("Soonest", TODAY - 2 * DAY),
      dueIssue("Sooner", TODAY + DAY),
    ]);

    expect(namesOf(sorted)).toEqual(["Soonest", "Sooner", "Later"]);
  });

  it("puts the issues without a due date last", () => {
    const sorted = sortByDueDate([dueIssue("Undated", undefined), dueIssue("Dated", TODAY + DAY)]);

    expect(namesOf(sorted)).toEqual(["Dated", "Undated"]);
  });

  it("keeps the issues without a due date in the order they arrived", () => {
    const sorted = sortByDueDate([
      dueIssue("First undated"),
      dueIssue("Second undated"),
      dueIssue("Dated", TODAY),
    ]);

    expect(namesOf(sorted)).toEqual(["Dated", "First undated", "Second undated"]);
  });

  it("keeps every issue, including two due on the same day", () => {
    const sameDay = [
      dueIssue("Same day A", TODAY),
      dueIssue("Same day B", TODAY),
      dueIssue("Other", TODAY + DAY),
    ];

    expect(sortByDueDate(sameDay)).toHaveLength(sameDay.length);
    expect(namesOf(sortByDueDate(sameDay)).sort()).toEqual(namesOf(sameDay).sort());
  });

  it("leaves the list it was given untouched", () => {
    const issues = [dueIssue("Later", TODAY + 5 * DAY), dueIssue("Sooner", TODAY)];

    sortByDueDate(issues);

    expect(namesOf(issues)).toEqual(["Later", "Sooner"]);
  });
});
