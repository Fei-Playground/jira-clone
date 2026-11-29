/**
 * Due dates are date-only values, stored as the timestamp of that date at
 * midnight UTC. These helpers read and write them in UTC as well, so the day
 * never shifts between the server and the browser.
 */

export const formatDueDate = (dueDate: number): string =>
  new Date(dueDate).toLocaleDateString("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

/** The `YYYY-MM-DD` value a date input expects. */
export const toDueDateInputValue = (dueDate: number): string =>
  new Date(dueDate).toISOString().slice(0, 10);

/** The timestamp a submitted date input value stands for, if it is a valid date. */
export const parseDueDateInputValue = (value: string | null): number | undefined => {
  if (!value) return undefined;

  const dueDate = new Date(`${value}T00:00:00.000Z`).getTime();
  return Number.isNaN(dueDate) ? undefined : dueDate;
};
