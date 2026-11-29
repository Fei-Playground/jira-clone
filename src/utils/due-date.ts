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

  const dueDate = new Date(`${value}T00:00:00.000Z`);

  if (Number.isNaN(dueDate.getTime())) return undefined;

  // A day that does not exist (30 February, or 29 February in a common year)
  // is parsed as a *different* day rather than failing, so read the day back
  // and compare it before trusting the value.
  if (toDueDateInputValue(dueDate.getTime()) !== value) return undefined;

  return dueDate.getTime();
};
