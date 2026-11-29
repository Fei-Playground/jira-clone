import { beforeEach, describe, expect, it, vi } from "vitest";
import { userMock1 } from "@domain/user";
import { getIssue, updateIssue, createIssue } from "./issue";

const ISSUE_ID = "issue-1";
const NOW = new Date("2026-12-01T09:00:00.000Z");
const DECEMBER_3RD = Date.UTC(2026, 11, 3);

const db = vi.hoisted(() => ({
  issue: {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
}));

// The real client opens the sqlite file, which these tests must never touch.
vi.mock("./db.server", () => ({ db }));

const userRow = {
  id: userMock1.id,
  name: userMock1.name,
  image: userMock1.image,
  color: userMock1.color,
  createdAt: NOW,
  updatedAt: NOW,
};

/** The row a fresh read serves for an issue whose day is `dueDate`. */
const issueRow = (dueDate: Date | null) => ({
  id: ISSUE_ID,
  name: "Chase the vendor invoice",
  description: null,
  categoryId: "TODO",
  category: {
    id: "TODO",
    projectId: "project-1",
    type: "TODO",
    name: "To do",
    order: 0,
    createdAt: NOW,
    updatedAt: NOW,
  },
  priority: { id: "low", name: "Low", order: 0, createdAt: NOW, updatedAt: NOW },
  priorityId: "low",
  reporterId: userMock1.id,
  reporter: userRow,
  asigneeId: userMock1.id,
  asignee: userRow,
  comments: [],
  createdAt: NOW,
  updatedAt: NOW,
  dueDate,
});

const issueInput = (dueDate?: number) => ({
  name: "Chase the vendor invoice",
  description: "",
  categoryId: "TODO",
  priority: "low" as const,
  asigneeId: userMock1.id,
  reporterId: userMock1.id,
  comments: [],
  dueDate,
});

/** The `data` the write handed Prisma. */
const writtenData = (mock: typeof db.issue.create): { dueDate: unknown } =>
  mock.mock.calls[0][0].data;

beforeEach(() => {
  db.issue.findUnique.mockReset();
  db.issue.create.mockReset();
  db.issue.update.mockReset();
  db.issue.create.mockResolvedValue({ id: ISSUE_ID });
  db.issue.update.mockResolvedValue(issueRow(null));
});

describe("issue due date persistence", () => {
  it("stores the day it was given and serves that same day back", async () => {
    await createIssue(issueInput(DECEMBER_3RD));
    await updateIssue({ id: ISSUE_ID, ...issueInput(DECEMBER_3RD) });

    expect(writtenData(db.issue.create).dueDate).toEqual(new Date(DECEMBER_3RD));
    expect(writtenData(db.issue.update).dueDate).toEqual(new Date(DECEMBER_3RD));

    db.issue.findUnique.mockResolvedValue(issueRow(new Date(DECEMBER_3RD)));

    expect((await getIssue(ISSUE_ID))?.dueDate).toBe(DECEMBER_3RD);
  });

  it("stores no day at all for an issue without one, and reads none back", async () => {
    await createIssue(issueInput());
    await updateIssue({ id: ISSUE_ID, ...issueInput() });

    expect(writtenData(db.issue.create).dueDate).toBeNull();
    expect(writtenData(db.issue.update).dueDate).toBeNull();

    db.issue.findUnique.mockResolvedValue(issueRow(null));

    expect((await getIssue(ISSUE_ID))?.dueDate).toBeUndefined();
  });
});
