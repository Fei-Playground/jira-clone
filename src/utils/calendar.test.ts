// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  WEEKDAY_LABELS,
  formatMonth,
  getMonthOf,
  getMonthWeeks,
  groupByDueDate,
  shiftMonth,
} from "./calendar";

describe("getMonthOf", () => {
  it("takes the month out of a date", () => {
    expect(getMonthOf("2026-11-29")).toBe("2026-11");
  });
});

describe("shiftMonth", () => {
  it("moves to the next and previous month", () => {
    expect(shiftMonth("2026-11", 1)).toBe("2026-12");
    expect(shiftMonth("2026-11", -1)).toBe("2026-10");
  });

  it("rolls over the year in both directions", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });

  it("moves several months at once", () => {
    expect(shiftMonth("2026-11", 14)).toBe("2028-01");
    expect(shiftMonth("2026-11", -11)).toBe("2025-12");
  });

  it("stays on the same month for 0", () => {
    expect(shiftMonth("2026-11", 0)).toBe("2026-11");
  });
});

describe("formatMonth", () => {
  it("writes the month name and year", () => {
    expect(formatMonth("2026-11")).toBe("November 2026");
    expect(formatMonth("2027-01")).toBe("January 2027");
  });
});

describe("getMonthWeeks", () => {
  const dayCount = (weeks: (string | null)[][]) =>
    weeks.flat().filter((day) => day !== null).length;

  it("has one label for each day of the week, starting on Sunday", () => {
    expect(WEEKDAY_LABELS).toEqual(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
  });

  it("starts the first week on the day of the week the 1st falls on", () => {
    // 1 Nov 2026 is a Sunday, 1 Dec 2026 a Tuesday, 1 Aug 2026 a Saturday
    expect(getMonthWeeks("2026-11")[0][0]).toBe("2026-11-01");
    expect(getMonthWeeks("2026-12")[0]).toEqual([
      null,
      null,
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
    ]);
    expect(getMonthWeeks("2026-08")[0]).toEqual([null, null, null, null, null, null, "2026-08-01"]);
  });

  it("pads the last week after the last day of the month", () => {
    const november = getMonthWeeks("2026-11");
    const december = getMonthWeeks("2026-12");

    expect(november[november.length - 1]).toEqual([
      "2026-11-29",
      "2026-11-30",
      null,
      null,
      null,
      null,
      null,
    ]);
    expect(december[december.length - 1]).toEqual([
      "2026-12-27",
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      null,
      null,
    ]);
  });

  it("needs no padding when the month fills whole weeks", () => {
    // Feb 2026 has 28 days and starts on a Sunday
    const february = getMonthWeeks("2026-02");

    expect(february).toHaveLength(4);
    expect(february.flat()).not.toContain(null);
  });

  it("has a 29th of February only in leap years", () => {
    expect(getMonthWeeks("2028-02").flat()).toContain("2028-02-29");
    expect(getMonthWeeks("2027-02").flat()).not.toContain("2027-02-29");
    expect(dayCount(getMonthWeeks("2028-02"))).toBe(29);
    expect(dayCount(getMonthWeeks("2027-02"))).toBe(28);
  });

  it.each([
    ["2026-11", 30],
    ["2026-12", 31],
    ["2027-01", 31],
    ["2026-02", 28],
  ])("lists every day of %s once, in order", (month, days) => {
    const placed = getMonthWeeks(month)
      .flat()
      .filter((day): day is string => day !== null);

    expect(placed).toHaveLength(days);
    expect(placed[0]).toBe(`${month}-01`);
    expect(placed[days - 1]).toBe(`${month}-${days}`);
    expect([...placed].sort()).toEqual(placed);
    placed.forEach((day) => expect(getMonthOf(day)).toBe(month));
  });

  it("gives every week seven days", () => {
    ["2026-02", "2026-08", "2026-11", "2026-12", "2028-02"].forEach((month) => {
      getMonthWeeks(month).forEach((week) => expect(week).toHaveLength(7));
    });
  });
});

describe("groupByDueDate", () => {
  interface Item {
    id: string;
    dueDate?: string;
  }

  it("groups items by their due date, keeping their order", () => {
    const a: Item = { id: "a", dueDate: "2026-12-01" };
    const b: Item = { id: "b", dueDate: "2026-12-04" };
    const c: Item = { id: "c", dueDate: "2026-12-01" };

    const grouped = groupByDueDate([a, b, c]);

    expect(grouped.get("2026-12-01")).toEqual([a, c]);
    expect(grouped.get("2026-12-04")).toEqual([b]);
    expect(grouped.size).toBe(2);
  });

  it("leaves out items without a due date", () => {
    const grouped = groupByDueDate<Item>([
      { id: "a" },
      { id: "b", dueDate: "" },
      { id: "c", dueDate: "2026-12-01" },
    ]);

    expect([...grouped.keys()]).toEqual(["2026-12-01"]);
  });

  it("has no days for an empty list", () => {
    expect(groupByDueDate([]).size).toBe(0);
  });
});

describe("placing issues on the calendar", () => {
  interface Issue {
    id: string;
    dueDate?: string;
  }

  const issues: Issue[] = [
    { id: "overdue", dueDate: "2026-11-03" },
    { id: "today-a", dueDate: "2026-11-29" },
    { id: "today-b", dueDate: "2026-11-29" },
    { id: "next-month", dueDate: "2026-12-04" },
    { id: "last-day", dueDate: "2026-11-30" },
    { id: "next-year", dueDate: "2027-11-29" },
    { id: "no-date" },
  ];

  const placedIn = (month: string): Record<string, string[]> => {
    const byDate = groupByDueDate(issues);
    const placed: Record<string, string[]> = {};
    getMonthWeeks(month)
      .flat()
      .forEach((day) => {
        const onDay = day ? byDate.get(day) : undefined;
        if (day && onDay) placed[day] = onDay.map((issue) => issue.id);
      });
    return placed;
  };

  it("puts each issue on its due date in the month shown", () => {
    expect(placedIn("2026-11")).toEqual({
      "2026-11-03": ["overdue"],
      "2026-11-29": ["today-a", "today-b"],
      "2026-11-30": ["last-day"],
    });
  });

  it("shows an issue only in the month it is due", () => {
    expect(placedIn("2026-12")).toEqual({
      "2026-12-04": ["next-month"],
    });
    expect(placedIn("2026-10")).toEqual({});
  });

  it("does not show an issue in the same month of another year", () => {
    expect(placedIn("2027-11")).toEqual({
      "2027-11-29": ["next-year"],
    });
  });

  it("follows the month when moving back and forth", () => {
    const december = shiftMonth("2026-11", 1);

    expect(Object.keys(placedIn(december))).toEqual(["2026-12-04"]);
    expect(Object.keys(placedIn(shiftMonth(december, -1)))).toEqual([
      "2026-11-03",
      "2026-11-29",
      "2026-11-30",
    ]);
  });
});
