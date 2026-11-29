/**
 * Month math for the calendar page. Due dates are date-only values held at
 * midnight UTC, so the grid is built in UTC as well: an issue lands on the
 * same day here as the date its card prints, whatever the reader's timezone.
 */

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const DAYS_IN_WEEK = 7;

/** A month, named `YYYY-MM`. */
export type MonthKey = string;

const pad = (value: number): string => String(value).padStart(2, "0");

const partsOf = (month: MonthKey): [number, number] => {
  const [year, monthNumber] = month.split("-").map(Number);

  return [year, monthNumber];
};

/** The month a timestamp falls in. */
export const toMonthKey = (timestamp: number): MonthKey => {
  const date = new Date(timestamp);

  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;
};

/** Whether a value read from the URL names a month the calendar can show. */
export const isMonthKey = (value: unknown): value is MonthKey =>
  typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);

/** The month the reader is in now. */
export const currentMonth = (): MonthKey => toMonthKey(Date.now());

/** Midnight UTC of the first day of a month. */
export const startOfMonth = (month: MonthKey): number => {
  const [year, monthNumber] = partsOf(month);

  return Date.UTC(year, monthNumber - 1, 1);
};

/** The month a given number of months before or after another. */
export const addMonths = (month: MonthKey, months: number): MonthKey => {
  const [year, monthNumber] = partsOf(month);

  return toMonthKey(Date.UTC(year, monthNumber - 1 + months, 1));
};

/** The month written out, e.g. "November 2026". */
export const formatMonth = (month: MonthKey): string =>
  new Date(startOfMonth(month)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

const daysInMonth = (month: MonthKey): number => {
  const [year, monthNumber] = partsOf(month);

  // Day zero of the next month is the last day of this one.
  return new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
};

/**
 * Every day of the Sunday-first grid that covers a month, as midnight-UTC
 * timestamps. Whole weeks only, so the grid never ends on a ragged row.
 */
export const monthGrid = (month: MonthKey): number[] => {
  const firstWeekday = new Date(startOfMonth(month)).getUTCDay();
  const gridStart = startOfMonth(month) - firstWeekday * MS_PER_DAY;
  const cells = Math.ceil((firstWeekday + daysInMonth(month)) / DAYS_IN_WEEK) * DAYS_IN_WEEK;

  return Array.from({ length: cells }, (_, index) => gridStart + index * MS_PER_DAY);
};

/** The day of the month a grid day stands for. */
export const dayOfMonth = (day: number): number => new Date(day).getUTCDate();

/** Whether a grid day belongs to the month being shown. */
export const isInMonth = (day: number, month: MonthKey): boolean => toMonthKey(day) === month;

/** The seven weekday headings of the grid, Sunday first. */
export const weekdayLabels = (): string[] => {
  const aSunday = Date.UTC(2024, 0, 7);

  return Array.from({ length: DAYS_IN_WEEK }, (_, index) =>
    new Date(aSunday + index * MS_PER_DAY).toLocaleDateString("en-US", {
      weekday: "short",
      timeZone: "UTC",
    })
  );
};
