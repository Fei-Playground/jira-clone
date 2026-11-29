// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  compareDueDates,
  dueDateFromDb,
  dueDateToDb,
  filterByDueDate,
  formatDueDate,
  getDueStatus,
  getLocalToday,
  isDueThisWeek,
  isOverdue,
  isValidDueDate,
} from "./due-date";

const TODAY = "2026-11-29";

describe("isValidDueDate", () => {
  it.each(["2026-11-29", "2028-02-29", "2026-01-01", "2026-12-31"])(
    "accepts the real calendar date %s",
    (value) => {
      expect(isValidDueDate(value)).toBe(true);
    }
  );

  it.each([
    "",
    "2026-1-1",
    "26-01-01",
    "2026/01/01",
    "2026-01-01T00:00:00Z",
    "2026-13-01",
    "2026-00-10",
    "2026-02-30",
    "2027-02-29",
    "not a date",
  ])("rejects %j", (value) => {
    expect(isValidDueDate(value)).toBe(false);
  });
});

describe("database conversion", () => {
  it("stores a due date as midnight UTC so it never shifts with the timezone", () => {
    expect(dueDateToDb("2026-11-29")?.toISOString()).toBe("2026-11-29T00:00:00.000Z");
  });

  it("round-trips a due date", () => {
    expect(dueDateFromDb(dueDateToDb("2028-02-29"))).toBe("2028-02-29");
  });

  it("treats a missing or cleared due date as none", () => {
    expect(dueDateToDb(null)).toBeNull();
    expect(dueDateToDb(undefined)).toBeNull();
    expect(dueDateToDb("")).toBeNull();
    expect(dueDateFromDb(null)).toBeUndefined();
  });
});

describe("getLocalToday", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns the visitor's local date, padded", () => {
    vi.useFakeTimers();
    // Built from local parts, so the test holds in any timezone
    vi.setSystemTime(new Date(2026, 0, 5, 23, 30));

    expect(getLocalToday()).toBe("2026-01-05");
  });
});

describe("isOverdue", () => {
  it("is overdue once the due day is over", () => {
    expect(isOverdue("2026-11-28", TODAY)).toBe(true);
    expect(isOverdue("2020-01-15", TODAY)).toBe(true);
  });

  it("is not overdue on the due day itself", () => {
    expect(isOverdue(TODAY, TODAY)).toBe(false);
  });

  it("is not overdue before the due day", () => {
    expect(isOverdue("2026-11-30", TODAY)).toBe(false);
    expect(isOverdue("2030-06-20", TODAY)).toBe(false);
  });

  it("compares across month and year boundaries", () => {
    expect(isOverdue("2026-12-31", "2027-01-01")).toBe(true);
    expect(isOverdue("2027-01-01", "2026-12-31")).toBe(false);
    expect(isOverdue("2026-02-28", "2026-03-01")).toBe(true);
  });
});

describe("getDueStatus", () => {
  it("is overdue the day after the due date", () => {
    expect(getDueStatus("2026-11-28", TODAY)).toBe("overdue");
    expect(getDueStatus("2020-01-15", TODAY)).toBe("overdue");
  });

  it("is today only on the due date itself", () => {
    expect(getDueStatus(TODAY, TODAY)).toBe("today");
  });

  it("is upcoming before the due date", () => {
    expect(getDueStatus("2026-11-30", TODAY)).toBe("upcoming");
    expect(getDueStatus("2030-06-20", TODAY)).toBe("upcoming");
  });

  it("is upcoming until today is known", () => {
    expect(getDueStatus("2020-01-15", null)).toBe("upcoming");
    expect(getDueStatus(TODAY, null)).toBe("upcoming");
  });

  it("tells today from overdue across a year boundary", () => {
    expect(getDueStatus("2026-12-31", "2027-01-01")).toBe("overdue");
    expect(getDueStatus("2027-01-01", "2027-01-01")).toBe("today");
  });
});

describe("isDueThisWeek", () => {
  it("includes today and the next 6 days", () => {
    expect(isDueThisWeek("2026-11-29", TODAY)).toBe(true);
    expect(isDueThisWeek("2026-12-01", TODAY)).toBe(true);
    expect(isDueThisWeek("2026-12-05", TODAY)).toBe(true);
  });

  it("excludes the 7th day and later", () => {
    expect(isDueThisWeek("2026-12-06", TODAY)).toBe(false);
    expect(isDueThisWeek("2030-06-20", TODAY)).toBe(false);
  });

  it("excludes dates that have already passed", () => {
    expect(isDueThisWeek("2026-11-28", TODAY)).toBe(false);
    expect(isDueThisWeek("2020-01-15", TODAY)).toBe(false);
  });

  it("counts days across a year boundary", () => {
    expect(isDueThisWeek("2027-01-05", "2026-12-30")).toBe(true);
    expect(isDueThisWeek("2027-01-06", "2026-12-30")).toBe(false);
  });

  it("counts days across a leap day", () => {
    expect(isDueThisWeek("2028-02-29", "2028-02-26")).toBe(true);
    expect(isDueThisWeek("2028-03-03", "2028-02-26")).toBe(true);
    expect(isDueThisWeek("2028-03-04", "2028-02-26")).toBe(false);
    expect(isDueThisWeek("2027-03-04", "2027-02-26")).toBe(true);
    expect(isDueThisWeek("2027-03-05", "2027-02-26")).toBe(false);
  });
});

describe("compareDueDates", () => {
  it("sorts soonest first across months and years", () => {
    const dates = ["2027-01-02", "2026-12-31", "2026-02-10", "2026-12-04"];

    expect([...dates].sort(compareDueDates)).toEqual([
      "2026-02-10",
      "2026-12-04",
      "2026-12-31",
      "2027-01-02",
    ]);
  });

  it("treats equal dates as equal", () => {
    expect(compareDueDates("2026-11-29", "2026-11-29")).toBe(0);
  });
});

describe("filterByDueDate", () => {
  interface Item {
    name: string;
    dueDate?: string;
  }

  const past: Item = { name: "past", dueDate: "2026-11-01" };
  const yesterday: Item = { name: "yesterday", dueDate: "2026-11-28" };
  const today: Item = { name: "today", dueDate: "2026-11-29" };
  const in3: Item = { name: "in3", dueDate: "2026-12-02" };
  const in6: Item = { name: "in6", dueDate: "2026-12-05" };
  const in7: Item = { name: "in7", dueDate: "2026-12-06" };
  const far: Item = { name: "far", dueDate: "2030-06-20" };
  const none: Item = { name: "none" };
  // Deliberately not in date order
  const items = [in6, none, far, today, past, in7, in3, yesterday];

  const overdueOnly = { showOverdueOnly: true, showDueThisWeek: false };
  const thisWeek = { showOverdueOnly: false, showDueThisWeek: true };
  const both = { showOverdueOnly: true, showDueThisWeek: true };
  const neither = { showOverdueOnly: false, showDueThisWeek: false };

  const names = (list: Item[]) => list.map((item) => item.name);

  it("returns every item in its original order when no toggle is on", () => {
    expect(names(filterByDueDate(items, neither, TODAY))).toEqual(names(items));
  });

  it("keeps items without a due date when no toggle is on", () => {
    expect(filterByDueDate(items, neither, TODAY)).toContain(none);
  });

  it("with Overdue only, keeps just the overdue items, soonest first", () => {
    expect(names(filterByDueDate(items, overdueOnly, TODAY))).toEqual(["past", "yesterday"]);
  });

  it("with Due this week, keeps today and the next 6 days, soonest first", () => {
    expect(names(filterByDueDate(items, thisWeek, TODAY))).toEqual(["today", "in3", "in6"]);
  });

  it("with both toggles, keeps items matching either one, soonest first", () => {
    expect(names(filterByDueDate(items, both, TODAY))).toEqual([
      "past",
      "yesterday",
      "today",
      "in3",
      "in6",
    ]);
  });

  it("drops items without a due date when a toggle is on", () => {
    expect(filterByDueDate(items, overdueOnly, TODAY)).not.toContain(none);
    expect(filterByDueDate(items, thisWeek, TODAY)).not.toContain(none);
    expect(filterByDueDate(items, both, TODAY)).not.toContain(none);
  });

  it("keeps the original order of items due on the same day", () => {
    const first: Item = { name: "first", dueDate: "2026-12-01" };
    const second: Item = { name: "second", dueDate: "2026-12-01" };
    const earlier: Item = { name: "earlier", dueDate: "2026-11-30" };

    expect(names(filterByDueDate([first, second, earlier], thisWeek, TODAY))).toEqual([
      "earlier",
      "first",
      "second",
    ]);
    expect(names(filterByDueDate([second, first, earlier], thisWeek, TODAY))).toEqual([
      "earlier",
      "second",
      "first",
    ]);
  });

  it("does not change the list it is given", () => {
    const input = [in6, today, past];
    const copy = [...input];

    filterByDueDate(input, both, TODAY);

    expect(input).toEqual(copy);
  });

  it("returns nothing for a toggle until today is known", () => {
    expect(filterByDueDate(items, overdueOnly, null)).toEqual([]);
    expect(filterByDueDate(items, thisWeek, null)).toEqual([]);
  });

  it("still returns everything with no toggle while today is unknown", () => {
    expect(filterByDueDate(items, neither, null)).toEqual(items);
  });

  it("returns an empty list for an empty list", () => {
    expect(filterByDueDate([], both, TODAY)).toEqual([]);
  });
});

describe("formatDueDate", () => {
  it("formats a due date as shown on the board cards", () => {
    expect(formatDueDate("2026-12-04")).toBe("Dec 04, 2026");
    expect(formatDueDate("2020-01-15")).toBe("Jan 15, 2020");
  });
});
