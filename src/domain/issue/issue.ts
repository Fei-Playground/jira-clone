import { User, UserId } from "../user";
import { CategoryType } from "@domain/category";
import { Comment } from "../comment";
import { Priority } from "../priority";

export type IssueId = string;
export interface Issue {
  id: UserId;
  name: string;
  description?: string;
  categoryType?: CategoryType;
  reporter: User;
  asignee: User;
  comments: Comment[];
  priority: Priority;
  dueDate?: number;
  createdAt: number;
  updatedAt: number;
}

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const DAYS_IN_WEEK = 7;

/**
 * Midnight UTC of the current day, the boundary every due-date rule uses.
 * Exported so the calendar highlights the same day the overdue rule measures
 * from.
 */
export const startOfToday = (): number => {
  const now = new Date();

  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
};

/**
 * Due dates are date-only values, stored as the timestamp of that date at
 * midnight UTC, so they are compared against midnight UTC of the current day.
 * An issue due today is not overdue yet, and an issue with no due date is
 * never overdue.
 */
export const isOverdue = (dueDate?: number): boolean => {
  if (dueDate === undefined) return false;

  return dueDate < startOfToday();
};

/**
 * True on the day itself, the one day an issue is neither overdue nor still
 * ahead of the reader. An issue with no due date is never due today.
 */
export const isDueToday = (dueDate?: number): boolean => {
  if (dueDate === undefined) return false;

  const today = startOfToday();

  return dueDate >= today && dueDate < today + DAY_IN_MS;
};

/**
 * The week runs from today through the seventh day, so the filter always
 * covers a full week ahead rather than whatever is left of the calendar week.
 * An issue with no due date is never due this week.
 */
export const isDueThisWeek = (dueDate?: number): boolean => {
  if (dueDate === undefined) return false;

  const today = startOfToday();

  return dueDate >= today && dueDate < today + DAYS_IN_WEEK * DAY_IN_MS;
};

/** Orders issues by due date, soonest first, with undated issues last. */
export const sortByDueDate = (issues: Issue[]): Issue[] =>
  [...issues].sort((a, b) => {
    if (a.dueDate === undefined) return b.dueDate === undefined ? 0 : 1;
    if (b.dueDate === undefined) return -1;

    return a.dueDate - b.dueDate;
  });
