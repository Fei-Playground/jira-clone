// @vitest-environment node
import { describe, expect, it } from "vitest";
import { categoryTypeDict, categoryTypes } from "@domain/category";
import { prioritiesMock } from "@domain/priority";
import { usersMock } from "@domain/user";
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
  todoIssuesMock1,
  inProgressIssuesMock1,
  doneIssuesMock1,
  todoIssuesMock2,
  inProgressIssuesMock2,
  doneIssuesMock2,
].flat();

describe("issues: mock data", () => {
  it("has unique issue ids", () => {
    const ids = allIssues.map((issue) => issue.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("lists every issue id in defaultIssuesIds", () => {
    expect(defaultIssuesIds).toEqual(allIssues.map((issue) => issue.id));
  });

  it("gives every issue a name, reporter, asignee and priority", () => {
    for (const issue of allIssues) {
      expect(issue.name.trim()).not.toBe("");
      expect(issue.reporter).toBeDefined();
      expect(issue.asignee).toBeDefined();
      expect(prioritiesMock.map((priority) => priority.id)).toContain(issue.priority.id);
    }
  });

  it("only uses known users as reporter and asignee", () => {
    const userIds = usersMock.map((user) => user.id);
    for (const issue of allIssues) {
      expect(userIds).toContain(issue.reporter.id);
      expect(userIds).toContain(issue.asignee.id);
    }
  });

  it("never updates an issue before it was created", () => {
    for (const issue of allIssues) {
      expect(issue.updatedAt).toBeGreaterThanOrEqual(issue.createdAt);
    }
  });

  it("keeps comments as an array", () => {
    for (const issue of allIssues) {
      expect(Array.isArray(issue.comments)).toBe(true);
    }
  });
});

describe("issues: categories", () => {
  it("has a label for every category type", () => {
    for (const type of categoryTypes) {
      expect(categoryTypeDict[type]).toBeTruthy();
    }
  });

  it("maps the types to their board names", () => {
    expect(categoryTypeDict).toEqual({
      TODO: "To do",
      IN_PROGRESS: "In progress",
      DONE: "Done",
    });
  });
});

describe("issues: priorities", () => {
  it("orders low < medium < high", () => {
    const sorted = [...prioritiesMock].sort((a, b) => a.order - b.order);
    expect(sorted.map((priority) => priority.id)).toEqual(["low", "medium", "high"]);
  });
});
