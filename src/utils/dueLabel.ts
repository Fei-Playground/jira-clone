const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;
const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Exported so consumers can style the overdue label without matching on the copy.
export const OVERDUE_LABEL = "Overdue";

// How many days ahead still counts as "due soon": today, tomorrow and the day after.
export const DUE_SOON_DAYS = 2;

// Returns the timestamp of the local start of the day the given value falls on,
// or null when the value cannot be read as a date.
const toLocalDay = (value: string): number | null => {
  // "2024-05-20" is parsed as UTC midnight, which lands on the previous day for
  // anyone west of UTC, so date-only values are built from their parts instead.
  const date = DATE_ONLY_PATTERN.test(value)
    ? new Date(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)))
    : new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
};

// Whole calendar days between the due date and now: 0 is today, 1 is tomorrow and
// a negative number is overdue. Null when there is no due date to read.
const daysUntil = (date: string | null, now: Date): number | null => {
  const value = date?.trim();
  if (!value) return null;

  const dueDay = toLocalDay(value);
  if (dueDay === null) return null;

  const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  return Math.round((dueDay - nowDay) / MILLISECONDS_PER_DAY);
};

export const formatIssueDueLabel = (dueDate: string | null, today: Date): string => {
  const daysLeft = daysUntil(dueDate, today);
  if (daysLeft === null) return "";

  if (daysLeft < 0) return OVERDUE_LABEL;
  if (daysLeft === 0) return "Due today";
  if (daysLeft === 1) return "Due tomorrow";

  return `Due in ${daysLeft} days`;
};

export const isDueSoon = (date: string | null, now: Date): boolean => {
  const daysLeft = daysUntil(date, now);

  return daysLeft !== null && daysLeft >= 0 && daysLeft <= DUE_SOON_DAYS;
};
