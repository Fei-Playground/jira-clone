import { describe, expect, it } from "vitest";
import { categoryTypes } from "@domain/category";
import {
  defaultIssuesIds,
  doneIssuesMock1,
  doneIssuesMock2,
  inProgressIssuesMock1,
  inProgressIssuesMock2,
  todoIssuesMock1,
  todoIssuesMock2,
} from "./issue.mock";

const issueColumns = [
  todoIssuesMock1,
  inProgressIssuesMock1,
  doneIssuesMock1,
  todoIssuesMock2,
  inProgressIssuesMock2,
  doneIssuesMock2,
];
const allIssues = issueColumns.flat();

describe("issue mocks", () => {
  it("gives every issue its own id", () => {
    const ids = allIssues.map((issue) => issue.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(defaultIssuesIds).toEqual(ids);
  });

  it("files every issue under one of the board columns", () => {
    expect(
      allIssues.every((issue) => issue.categoryType && categoryTypes.includes(issue.categoryType))
    ).toBe(true);
  });

  it("gives every issue a reporter, an assignee and a priority", () => {
    expect(allIssues.every((issue) => issue.reporter && issue.asignee && issue.priority)).toBe(
      true
    );
    expect(allIssues.every((issue) => Array.isArray(issue.comments))).toBe(true);
  });

  it("keeps each column's issues in its own list", () => {
    expect(new Set(issueColumns).size).toBe(issueColumns.length);
    expect(doneIssuesMock2).toEqual([]);
  });
});
