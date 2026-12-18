// @vitest-environment node
import { copyFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { CategoryId } from "@domain/category";
import type { Issue } from "@domain/issue";
import type { PriorityId } from "@domain/priority";
import type { UserId } from "@domain/user";
import type { CreateIssueInputData, UpdateIssueInputData } from "@infrastructure/db/issue";

const MILISECONDS_PER_DAY = 1000 * 60 * 60 * 24;
const PROJECT_ID = "jira-clone";

// The app reads the committed database, so this test writes to a copy of it and
// points the client at that copy before the client is built.
const dbCopy = join("/tmp", `jira-clone-due-date-${process.pid}.db`);
copyFileSync("data.db", dbCopy);
process.env.DATABASE_URL = `file:${dbCopy}?connection_limit=1`;

const { getProject } = await import("@infrastructure/db/project");
const { createIssue, getIssue, updateIssue } = await import("@infrastructure/db/issue");

interface SeedIds {
  categoryId: CategoryId;
  priorityId: PriorityId;
  userId: UserId;
}

const projectIssues = async (): Promise<Issue[]> => {
  const project = await getProject(PROJECT_ID);

  if (!project) throw new Error(`the seeded project ${PROJECT_ID} is missing`);

  return project.categories.flatMap((category) => category.issues);
};

/** Ids the seeded project already has, so a new issue can hang off them. */
const seedIds = async (): Promise<SeedIds> => {
  const project = await getProject(PROJECT_ID);
  const category = project?.categories[0];
  const issue = category?.issues[0];

  if (!project || !category || !issue) {
    throw new Error(`the seeded project ${PROJECT_ID} has no issue to build on`);
  }

  return {
    categoryId: category.id,
    priorityId: issue.priority.id,
    userId: issue.reporter.id,
  };
};

const issueInput = (ids: SeedIds, dueDate?: number): CreateIssueInputData => ({
  name: "An issue read back by its date",
  description: "",
  categoryId: ids.categoryId,
  priority: ids.priorityId,
  asigneeId: ids.userId,
  reporterId: ids.userId,
  comments: [],
  dueDate,
});

const saveExisting = (ids: SeedIds, id: string, dueDate?: number): UpdateIssueInputData => ({
  ...issueInput(ids, dueDate),
  id,
});

describe("the due date the board and the panel read", () => {
  it("reaches the board with each issue, as that day's start", async () => {
    const dueDates = (await projectIssues()).map((issue) => issue.dueDate);
    const dated = dueDates.filter((dueDate): dueDate is number => dueDate !== undefined);

    expect(dated.length).toBeGreaterThan(0);
    for (const dueDate of dated) {
      expect(Number.isInteger(dueDate)).toBe(true);
      expect(dueDate % MILISECONDS_PER_DAY).toBe(0);
    }
    expect(dueDates).toContain(undefined);
  });

  it("keeps the date an issue is created with, and clears it when saved without one", async () => {
    const ids = await seedIds();
    const dueDate = Date.UTC(2026, 11, 22);
    const issueId = await createIssue(issueInput(ids, dueDate));

    expect((await getIssue(issueId))?.dueDate).toBe(dueDate);

    await updateIssue(saveExisting(ids, issueId));

    expect((await getIssue(issueId))?.dueDate).toBeUndefined();
  });

  it("sets a date on an issue that was created without one", async () => {
    const ids = await seedIds();
    const dueDate = Date.UTC(2027, 0, 5);
    const issueId = await createIssue(issueInput(ids));

    expect((await getIssue(issueId))?.dueDate).toBeUndefined();

    await updateIssue(saveExisting(ids, issueId, dueDate));

    expect((await getIssue(issueId))?.dueDate).toBe(dueDate);
  });
});
