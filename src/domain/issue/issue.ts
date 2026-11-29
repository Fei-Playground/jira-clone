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

/**
 * Due dates are date-only values, stored as the timestamp of that date at
 * midnight UTC, so they are compared against midnight UTC of the current day.
 * An issue due today is not overdue yet, and an issue with no due date is
 * never overdue.
 */
export const isOverdue = (dueDate?: number): boolean => {
  if (dueDate === undefined) return false;

  const now = new Date();
  const startOfToday = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

  return dueDate < startOfToday;
};
