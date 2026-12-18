export type DueDateStatus = "overdue" | "today" | "upcoming";

const MILISECONDS_PER_DAY = 1000 * 60 * 60 * 24;
const DATE_INPUT_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

// A due date is the UTC midnight of the day it falls on, so every comparison
// happens on whole days and the server and the browser agree on which day
// "today" is.
const startOfUtcDay = (timestamp: number): number => {
  const date = new Date(timestamp);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
};

const daysUntil = (dueDate: number, today: number): number =>
  Math.round((startOfUtcDay(dueDate) - startOfUtcDay(today)) / MILISECONDS_PER_DAY);

export const getDueDateStatus = (dueDate: number, today: number = Date.now()): DueDateStatus => {
  const days = daysUntil(dueDate, today);
  if (days < 0) return "overdue";
  if (days === 0) return "today";
  return "upcoming";
};

export const formatDueDateLabel = (dueDate: number, today: number = Date.now()): string => {
  const status = getDueDateStatus(dueDate, today);
  if (status === "overdue") return "Overdue";
  if (status === "today") return "Due today";

  const days = daysUntil(dueDate, today);
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days`;
};

export const formatDueDateInput = (dueDate?: number): string => {
  if (dueDate === undefined) return "";

  const date = new Date(dueDate);
  const month = `${date.getUTCMonth() + 1}`.padStart(2, "0");
  const day = `${date.getUTCDate()}`.padStart(2, "0");

  return `${date.getUTCFullYear()}-${month}-${day}`;
};

export const parseDueDateInput = (value: unknown): number | undefined => {
  if (typeof value !== "string") return undefined;

  const match = DATE_INPUT_PATTERN.exec(value);
  if (!match) return undefined;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month, day));

  const isRealDate =
    date.getUTCFullYear() === year && date.getUTCMonth() === month && date.getUTCDate() === day;

  return isRealDate ? date.getTime() : undefined;
};
