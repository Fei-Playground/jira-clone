import { beforeEach, describe, expect, it, vi } from "vitest";
import type {
  Category as CategoryRow,
  Prisma,
  Priority as PriorityRow,
  User as UserRow,
} from "@prisma/client";
import {
  createIssue,
  deleteIssue,
  getIssue,
  updateIssue,
  updateIssueCategory,
} from "./issue";
import type { CreateIssueInputData, UpdateIssueInputData } from "./issue";

const dbMock = vi.hoisted(() => ({
  issue: {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("./db.server", () => ({ db: dbMock }));

type IssueRow = Prisma.IssueGetPayload<{
  include: {
    asignee: true;
    reporter: true;
    category: true;
    priority: true;
    comments: { include: { user: true } };
  };
}>;

const reporterRow: UserRow = {
  id: "reporter-1",
  name: "Daniel Serrano",
  image: "daniel.webp",
  color: "#dae3f9",
  createdAt: new Date("2022-01-01T10:00:00.000Z"),
  updatedAt: new Date("2022-01-02T10:00:00.000Z"),
};

const assigneeRow: UserRow = {
  id: "assignee-1",
  name: "Woody",
  image: "woody.webp",
  color: "#f9dae3",
  createdAt: new Date("2022-01-01T11:00:00.000Z"),
  updatedAt: new Date("2022-01-02T11:00:00.000Z"),
};

const priorityRow: PriorityRow = {
  id: "medium",
  order: 1,
  name: "Medium",
  createdAt: new Date("2022-01-01T08:00:00.000Z"),
  updatedAt: new Date("2022-01-01T08:00:00.000Z"),
};

const categoryRow: CategoryRow = {
  id: "category-1",
  projectId: "project-1",
  type: "IN_PROGRESS",
  name: "In progress",
  order: 1,
  createdAt: new Date("2022-01-01T09:00:00.000Z"),
  updatedAt: new Date("2022-01-01T09:00:00.000Z"),
};

const commentRow = {
  id: "comment-1",
  issueId: "issue-1",
  userId: "reporter-1",
  message: "First!",
  createdAt: new Date("2022-01-20T10:00:00.000Z"),
  updatedAt: new Date("2022-01-21T10:00:00.000Z"),
  user: reporterRow,
};

const issueRow: IssueRow = {
  id: "issue-1",
  categoryId: "category-1",
  name: "Add dark mode",
  description: "Support a dark theme",
  reporterId: "reporter-1",
  asigneeId: "assignee-1",
  priorityId: "medium",
  createdAt: new Date("2022-01-18T11:00:00.000Z"),
  updatedAt: new Date("2022-01-23T15:28:00.000Z"),
  asignee: assigneeRow,
  reporter: reporterRow,
  category: categoryRow,
  priority: priorityRow,
  comments: [commentRow],
};

const input: CreateIssueInputData = {
  name: "New issue",
  description: "Some description",
  categoryId: "category-1",
  priority: "high",
  asigneeId: "assignee-1",
  reporterId: "reporter-1",
  comments: [
    {
      id: "comment-1",
      user: { id: "reporter-1", name: "Daniel Serrano" },
      message: "First!",
      createdAt: 0,
      updatedAt: 0,
    },
  ],
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe("getIssue", () => {
  it("returns null when the issue does not exist", async () => {
    dbMock.issue.findUnique.mockResolvedValue(null);

    await expect(getIssue("missing")).resolves.toBeNull();
  });

  it("loads the issue with everything the panel shows", async () => {
    dbMock.issue.findUnique.mockResolvedValue(issueRow);

    await getIssue("issue-1");

    expect(dbMock.issue.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "issue-1" },
        include: expect.objectContaining({
          asignee: true,
          reporter: true,
          category: true,
          priority: true,
          comments: expect.objectContaining({ orderBy: { createdAt: "asc" } }),
        }),
      })
    );
  });

  it("maps the database row to a domain issue", async () => {
    dbMock.issue.findUnique.mockResolvedValue(issueRow);

    const issue = await getIssue("issue-1");

    expect(issue).toEqual({
      id: "issue-1",
      name: "Add dark mode",
      description: "Support a dark theme",
      categoryType: "IN_PROGRESS",
      priority: priorityRow,
      asignee: assigneeRow,
      reporter: reporterRow,
      comments: [
        {
          id: "comment-1",
          issueId: "issue-1",
          userId: "reporter-1",
          message: "First!",
          createdAt: commentRow.createdAt.getTime(),
          updatedAt: commentRow.updatedAt.getTime(),
          user: {
            ...reporterRow,
            createdAt: reporterRow.createdAt.getTime(),
            updatedAt: reporterRow.updatedAt.getTime(),
          },
        },
      ],
      createdAt: issueRow.createdAt.getTime(),
      updatedAt: issueRow.updatedAt.getTime(),
    });
  });

  it("turns empty columns into undefined", async () => {
    dbMock.issue.findUnique.mockResolvedValue({
      ...issueRow,
      description: null,
      reporter: { ...reporterRow, image: null },
    });

    const issue = await getIssue("issue-1");

    expect(issue?.description).toBeUndefined();
    expect(issue?.reporter.image).toBeUndefined();
  });
});

describe("createIssue", () => {
  it("returns the id of the new issue", async () => {
    dbMock.issue.create.mockResolvedValue({ id: "created-1" });

    await expect(createIssue(input)).resolves.toBe("created-1");
  });

  it("writes the issue with its category, priority and first comment", async () => {
    dbMock.issue.create.mockResolvedValue({ id: "created-1" });

    await createIssue(input);

    expect(dbMock.issue.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        name: "New issue",
        description: "Some description",
        categoryId: "category-1",
        asigneeId: "assignee-1",
        reporterId: "reporter-1",
        priorityId: "high",
        comments: {
          create: [
            {
              message: "First!",
              user: { connect: { id: "reporter-1" } },
            },
          ],
        },
      }),
    });

    const createComment = dbMock.issue.create.mock.calls[0][0].data.comments.create[0];
    // The comment id is left to the database, never taken from the client.
    expect(createComment).toHaveProperty("id");
    expect(createComment.id).toBeUndefined();
  });

  it("does not send the domain priority object to the database", async () => {
    dbMock.issue.create.mockResolvedValue({ id: "created-1" });

    await createIssue(input);

    const data = dbMock.issue.create.mock.calls[0][0].data;
    expect(data.priority).toBeUndefined();
    expect(data.priorityId).toBe("high");
  });
});

describe("updateIssue", () => {
  it("updates the issue and upserts its comments", async () => {
    dbMock.issue.update.mockResolvedValue({ id: "issue-1" });

    const update: UpdateIssueInputData = { ...input, id: "issue-1" };
    await updateIssue(update);

    expect(dbMock.issue.update).toHaveBeenCalledWith({
      where: { id: "issue-1" },
      data: expect.objectContaining({
        priorityId: "high",
        comments: {
          upsert: [
            {
              where: { id: "comment-1" },
              create: {
                message: "First!",
                user: { connect: { id: "reporter-1" } },
              },
              update: {
                id: "comment-1",
                message: "First!",
                user: { connect: { id: "reporter-1" } },
              },
            },
          ],
        },
      }),
    });
  });
});

describe("updateIssueCategory", () => {
  it("moves the issue to the given category", async () => {
    dbMock.issue.update.mockResolvedValue({ id: "issue-1" });

    await updateIssueCategory({ issueId: "issue-1", categoryId: "category-2" });

    expect(dbMock.issue.update).toHaveBeenCalledWith({
      where: { id: "issue-1" },
      data: { category: { connect: { id: "category-2" } } },
    });
  });
});

describe("deleteIssue", () => {
  it("deletes the issue by id", async () => {
    dbMock.issue.delete.mockResolvedValue({ id: "issue-1" });

    await deleteIssue("issue-1");

    expect(dbMock.issue.delete).toHaveBeenCalledWith({
      where: { id: "issue-1" },
    });
  });
});
