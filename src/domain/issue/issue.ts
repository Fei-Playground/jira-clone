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
  /** Total comments, for views that don't load the full comment list (e.g. the board). */
  commentCount?: number;
  priority: Priority;
  createdAt: number;
  updatedAt: number;
}
