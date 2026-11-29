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

export const formatDueDate = (dueDate: string): string => {
  const [year, month, day] = dueDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};
