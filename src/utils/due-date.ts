const DUE_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Due dates are plain calendar dates (`YYYY-MM-DD`), never timestamps, so they don't shift across timezones. */
export const isValidDueDate = (value: string): boolean => {
  if (!DUE_DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

export const dueDateToDb = (dueDate: string | null | undefined): Date | null =>
  dueDate ? new Date(`${dueDate}T00:00:00.000Z`) : null;

export const dueDateFromDb = (dueDate: Date | null): string | undefined =>
  dueDate ? dueDate.toISOString().slice(0, 10) : undefined;

/** Today's date in the browser's local timezone, as `YYYY-MM-DD`. */
export const getLocalToday = (): string => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
};

/** A due date has passed once its day is over: due today is not overdue. */
export const isOverdue = (dueDate: string, today: string): boolean => dueDate < today;

export type DueStatus = "overdue" | "today" | "upcoming";

/** `today` is `null` until the browser has told us the visitor's date, so nothing is due or overdue yet. */
export const getDueStatus = (
  dueDate: string,
  today: string | null
): DueStatus => {
  if (today === null) return "upcoming";
  if (isOverdue(dueDate, today)) return "overdue";
  return dueDate === today ? "today" : "upcoming";
};

const DAYS_IN_WEEK = 7;

const addDays = (date: string, days: number): string => {
  const result = new Date(`${date}T00:00:00.000Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
};

/** "This week" is a rolling window: today and the next 6 days, so it needs no locale-specific week start. */
export const isDueThisWeek = (dueDate: string, today: string): boolean =>
  dueDate >= today && dueDate <= addDays(today, DAYS_IN_WEEK - 1);

/** Sorts due dates soonest first (`YYYY-MM-DD` strings sort chronologically). */
export const compareDueDates = (a: string, b: string): number => a.localeCompare(b);

export interface DueDateFilters {
  showOverdueOnly: boolean;
  showDueThisWeek: boolean;
}

/**
 * Keeps only the items matching the due date toggles, soonest due date first.
 * With both toggles on an item passes if it matches either one: an overdue date
 * and a date within this week can never be the same date.
 * With no toggle on the items come back untouched; `today` is `null` until the
 * browser has told us the visitor's date, so nothing can match a toggle yet.
 */
export const filterByDueDate = <T extends { dueDate?: string }>(
  items: T[],
  { showOverdueOnly, showDueThisWeek }: DueDateFilters,
  today: string | null
): T[] => {
  if (!showOverdueOnly && !showDueThisWeek) return items;
  if (today === null) return [];

  const matches = (dueDate: string): boolean =>
    (showOverdueOnly && isOverdue(dueDate, today)) ||
    (showDueThisWeek && isDueThisWeek(dueDate, today));

  return items
    .filter((item) => !!item.dueDate && matches(item.dueDate))
    .sort((a, b) => compareDueDates(a.dueDate ?? "", b.dueDate ?? ""));
};

export const formatDueDate = (dueDate: string): string => {
  const [year, month, day] = dueDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};
