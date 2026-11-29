import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MonthKey } from "@utils/calendar";
import {
  addMonths,
  currentMonth,
  dayOfMonth,
  formatMonth,
  isInMonth,
  isMonthKey,
  monthGrid,
  startOfMonth,
  toMonthKey,
  weekdayLabels,
} from "@utils/calendar";

const DAY = 24 * 60 * 60 * 1000;

/** 1 November 2026, a Sunday, so its grid needs no leading days. */
const NOVEMBER: MonthKey = "2026-11";

const days = (grid: number[]): number[] => grid.map(dayOfMonth);

const isContiguous = (grid: number[]): boolean =>
  grid.every((day, index) => index === 0 || day - grid[index - 1] === DAY);

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-11-29T12:00:00.000Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("toMonthKey", () => {
  it("names the month a timestamp falls in", () => {
    expect(toMonthKey(Date.UTC(2026, 10, 29))).toBe(NOVEMBER);
    expect(toMonthKey(Date.UTC(2026, 11, 25))).toBe("2026-12");
  });

  it("pads a single-digit month", () => {
    expect(toMonthKey(Date.UTC(2026, 0, 1))).toBe("2026-01");
    expect(toMonthKey(Date.UTC(2026, 8, 30))).toBe("2026-09");
  });

  it("reads the day in UTC, so the last instant of a month stays in it", () => {
    expect(toMonthKey(Date.UTC(2026, 10, 30, 23, 59, 59, 999))).toBe(NOVEMBER);
    expect(toMonthKey(Date.UTC(2026, 11, 1) - 1)).toBe(NOVEMBER);
    expect(toMonthKey(Date.UTC(2026, 11, 1))).toBe("2026-12");
  });
});

describe("isMonthKey", () => {
  it("accepts a month the calendar can show", () => {
    expect(isMonthKey("2026-11")).toBe(true);
    expect(isMonthKey("2026-01")).toBe(true);
    expect(isMonthKey("2026-12")).toBe(true);
    expect(isMonthKey("1999-06")).toBe(true);
  });

  it("refuses a month that does not exist", () => {
    expect(isMonthKey("2026-13")).toBe(false);
    expect(isMonthKey("2026-00")).toBe(false);
  });

  it("refuses a key that is not zero-padded or not a month", () => {
    expect(isMonthKey("2026-1")).toBe(false);
    expect(isMonthKey("26-11")).toBe(false);
    expect(isMonthKey("2026-11-01")).toBe(false);
    expect(isMonthKey("November 2026")).toBe(false);
    expect(isMonthKey("")).toBe(false);
  });

  it("refuses anything that is not a string", () => {
    expect(isMonthKey(null)).toBe(false);
    expect(isMonthKey(undefined)).toBe(false);
    expect(isMonthKey(202611)).toBe(false);
    expect(isMonthKey(["2026-11"])).toBe(false);
  });
});

describe("currentMonth", () => {
  it("is the month the reader is in", () => {
    expect(currentMonth()).toBe(NOVEMBER);
  });

  it("is the month of the first and the last instant of a month", () => {
    vi.setSystemTime(new Date("2026-12-01T00:00:00.000Z"));
    expect(currentMonth()).toBe("2026-12");

    vi.setSystemTime(new Date("2026-11-30T23:59:59.999Z"));
    expect(currentMonth()).toBe(NOVEMBER);
  });
});

describe("startOfMonth", () => {
  it("is midnight UTC of the first day", () => {
    expect(startOfMonth(NOVEMBER)).toBe(Date.UTC(2026, 10, 1));
    expect(startOfMonth("2026-01")).toBe(Date.UTC(2026, 0, 1));
  });

  it("maps December to the twelfth month", () => {
    expect(startOfMonth("2026-12")).toBe(Date.UTC(2026, 11, 1));
  });
});

describe("addMonths", () => {
  it("steps one month forward and back", () => {
    expect(addMonths(NOVEMBER, 1)).toBe("2026-12");
    expect(addMonths(NOVEMBER, -1)).toBe("2026-10");
  });

  it("crosses the end of a year", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
  });

  it("steps more than a year at a time", () => {
    expect(addMonths(NOVEMBER, -13)).toBe("2025-10");
    expect(addMonths("2026-02", 11)).toBe("2027-01");
    expect(addMonths(NOVEMBER, 12)).toBe("2027-11");
  });

  it("always lands on the first day, so a short month never shifts it", () => {
    expect(startOfMonth(addMonths("2026-01", 1))).toBe(Date.UTC(2026, 1, 1));
    expect(startOfMonth(addMonths("2026-03", -1))).toBe(Date.UTC(2026, 1, 1));
  });
});

describe("formatMonth", () => {
  it("writes the month out in full", () => {
    expect(formatMonth(NOVEMBER)).toBe("November 2026");
    expect(formatMonth("2026-01")).toBe("January 2026");
    expect(formatMonth("2027-12")).toBe("December 2027");
  });
});

describe("monthGrid", () => {
  it("is a whole number of weeks", () => {
    for (const month of ["2026-02", "2026-05", NOVEMBER, "2026-12"]) {
      expect(monthGrid(month).length % 7).toBe(0);
    }
  });

  it("starts on a Sunday", () => {
    for (const month of ["2026-02", "2026-05", NOVEMBER, "2026-12"]) {
      expect(new Date(monthGrid(month)[0]).getUTCDay()).toBe(0);
    }
  });

  it("runs every day of the month in order, without a gap", () => {
    const grid = monthGrid(NOVEMBER);

    expect(grid).toHaveLength(35);
    expect(isContiguous(grid)).toBe(true);
  });

  it("needs no leading days when the month starts on a Sunday", () => {
    const grid = monthGrid("2026-02");

    expect(grid).toHaveLength(28);
    expect(grid[0]).toBe(Date.UTC(2026, 1, 1));
  });

  it("pads six days of the previous month when the month starts on a Saturday", () => {
    const grid = monthGrid("2026-08");

    expect(grid).toHaveLength(42);
    expect(grid[0]).toBe(Date.UTC(2026, 6, 26));
    expect(grid[6]).toBe(Date.UTC(2026, 7, 1));
  });

  it("covers the month's own last day", () => {
    expect(monthGrid(NOVEMBER)).toContain(Date.UTC(2026, 10, 30));
    expect(monthGrid("2026-02")).toContain(Date.UTC(2026, 1, 28));
  });
});

describe("dayOfMonth", () => {
  it("prints the day of the month for every cell of the grid", () => {
    const grid = monthGrid(NOVEMBER);

    expect(dayOfMonth(grid[0])).toBe(1);
    expect(dayOfMonth(grid[29])).toBe(30);
  });

  it("restarts at 1 in the trailing row of the next month", () => {
    const grid = monthGrid(NOVEMBER);

    expect(days(grid.slice(30))).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("isInMonth", () => {
  it("counts every day of the month itself", () => {
    const ownDays = monthGrid(NOVEMBER).filter((day) => isInMonth(day, NOVEMBER));

    expect(ownDays).toHaveLength(30);
    expect(ownDays[0]).toBe(Date.UTC(2026, 10, 1));
    expect(ownDays[29]).toBe(Date.UTC(2026, 10, 30));
  });

  it("leaves out the trailing days that belong to the next month", () => {
    const grid = monthGrid(NOVEMBER);

    expect(isInMonth(grid[30], NOVEMBER)).toBe(false);
    expect(toMonthKey(grid[30])).toBe("2026-12");
  });

  it("leaves out the leading days that belong to the previous month", () => {
    const grid = monthGrid("2026-08");

    expect(isInMonth(grid[0], "2026-08")).toBe(false);
    expect(toMonthKey(grid[0])).toBe("2026-07");
    expect(isInMonth(grid[6], "2026-08")).toBe(true);
  });

  it("places an issue due on the third of December in November's grid but not in November", () => {
    const dueDate = Date.UTC(2026, 11, 3);
    const grid = monthGrid(NOVEMBER);

    expect(grid).toContain(dueDate);
    expect(isInMonth(dueDate, NOVEMBER)).toBe(false);
    expect(isInMonth(dueDate, "2026-12")).toBe(true);
  });
});

describe("weekdayLabels", () => {
  it("names the seven days of the week, Sunday first", () => {
    const labels = weekdayLabels();

    expect(labels).toHaveLength(7);
    expect(labels[0]).toBe("Sun");
    expect(labels[6]).toBe("Sat");
    expect(new Set(labels).size).toBe(7);
  });
});
