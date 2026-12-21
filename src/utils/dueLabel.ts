const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;
const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Exported so consumers can style the overdue label without matching on the copy.
export const OVERDUE_LABEL = "Overdue";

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

export const formatIssueDueLabel = (dueDate: string | null, today: Date): string => {
  const value = dueDate?.trim();
  if (!value) return "";

  const dueDay = toLocalDay(value);
  if (dueDay === null) return "";

  const todayDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const daysLeft = Math.round((dueDay - todayDay) / MILLISECONDS_PER_DAY);

  if (daysLeft < 0) return OVERDUE_LABEL;
  if (daysLeft === 0) return "Due today";
  if (daysLeft === 1) return "Due tomorrow";

  return `Due in ${daysLeft} days`;
};
