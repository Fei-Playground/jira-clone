import { describe, expect, expectTypeOf, it } from "vitest";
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
import type { Issue } from "./issue";

const allIssues: Issue[] = [
  ...todoIssuesMock1,
  ...inProgressIssuesMock1,
  ...doneIssuesMock1,
  ...todoIssuesMock2,
  ...inProgressIssuesMock2,
  ...doneIssuesMock2,
];

describe("issue mocks", () => {
  it("gives every issue a unique id", () => {
    const ids = allIssues.map((issue) => issue.id);

    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives every issue a name, a reporter, an asignee, a priority and comments", () => {
    for (const issue of allIssues) {
      expect(issue.name.trim()).not.toBe("");
      expect(issue.reporter.name.trim()).not.toBe("");
      expect(issue.asignee.name.trim()).not.toBe("");
      expect(issue.priority.id).toMatch(/^(low|medium|high)$/);
      expect(Array.isArray(issue.comments)).toBe(true);
    }
  });

  it("gives every issue a category type that is one of the board columns", () => {
    for (const issue of allIssues) {
      expect(categoryTypes).toContain(issue.categoryType);
    }
  });

  it("leaves the done column of the second project empty", () => {
    expect(doneIssuesMock2).toEqual([]);
  });

  it("is typed as a list of issues", () => {
    expectTypeOf(allIssues).toEqualTypeOf<Issue[]>();
  });
});

describe("defaultIssuesIds", () => {
  it("lists the id of every mock issue, once each", () => {
    expect(defaultIssuesIds).toEqual(allIssues.map((issue) => issue.id));
    expect(new Set(defaultIssuesIds).size).toBe(defaultIssuesIds.length);
  });
});
