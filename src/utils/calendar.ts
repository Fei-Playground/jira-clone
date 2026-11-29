/** Months are `YYYY-MM` strings and days are `YYYY-MM-DD` strings, built from UTC dates so they never shift with the timezone. */
const DAYS_IN_WEEK = 7;

export const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const getMonthOf = (date: string): string => date.slice(0, 7);

const parseMonth = (month: string): { year: number; monthIndex: number } => {
  const [year, monthNumber] = month.split("-").map(Number);
  return { year, monthIndex: monthNumber - 1 };
};

export const shiftMonth = (month: string, delta: number): string => {
  const { year, monthIndex } = parseMonth(month);
  return new Date(Date.UTC(year, monthIndex + delta, 1)).toISOString().slice(0, 7);
};

export const formatMonth = (month: string): string => {
  const { year, monthIndex } = parseMonth(month);
  return new Date(Date.UTC(year, monthIndex, 1)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
};

/** Groups items by their due date; items without a due date are left out. */
export const groupByDueDate = <T extends { dueDate?: string }>(
  items: T[]
): Map<string, T[]> => {
  const byDate = new Map<string, T[]>();
  items.forEach((item) => {
    if (!item.dueDate) return;
    byDate.set(item.dueDate, [...(byDate.get(item.dueDate) ?? []), item]);
  });
  return byDate;
};

/** The month as weeks starting on Sunday; days outside the month are `null`. */
export const getMonthWeeks = (month: string): (string | null)[][] => {
  const { year, monthIndex } = parseMonth(month);
  const firstWeekday = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();

  const days: (string | null)[] = Array(firstWeekday).fill(null);
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(`${month}-${String(day).padStart(2, "0")}`);
  }
  while (days.length % DAYS_IN_WEEK !== 0) {
    days.push(null);
  }

  const weeks: (string | null)[][] = [];
  for (let i = 0; i < days.length; i += DAYS_IN_WEEK) {
    weeks.push(days.slice(i, i + DAYS_IN_WEEK));
  }
  return weeks;
};
