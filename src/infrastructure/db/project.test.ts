import { beforeEach, describe, expect, it, vi } from "vitest";
import type {
  Category as CategoryRow,
  Prisma,
  Priority as PriorityRow,
  User as UserRow,
} from "@prisma/client";
import {
  createProject,
  deleteProject,
  getProject,
  getProjectSummary,
  getProjectsSummary,
} from "./project";

const dbMock = vi.hoisted(() => ({
  project: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("./db.server", () => ({ db: dbMock }));

type ProjectRow = Prisma.ProjectGetPayload<{
  include: {
    users: true;
    categories: {
      include: {
        issues: {
          select: {
            id: true;
            name: true;
            priority: true;
            createdAt: true;
            reporter: true;
            asignee: true;
          };
        };
      };
    };
  };
}>;

type ProjectSummaryRow = Prisma.ProjectGetPayload<{
  select: {
    id: true;
    name: true;
    description: true;
    image: true;
    createdAt: true;
  };
}>;

const userRow: UserRow = {
  id: "user-1",
  name: "Daniel Serrano",
  image: "daniel.webp",
  color: "#dae3f9",
  createdAt: new Date("2022-01-01T10:00:00.000Z"),
  updatedAt: new Date("2022-01-01T10:00:00.000Z"),
};

const priorityRow: PriorityRow = {
  id: "high",
  order: 2,
  name: "High",
  createdAt: new Date("2022-01-01T08:00:00.000Z"),
  updatedAt: new Date("2022-01-01T08:00:00.000Z"),
};

const categoryRow: CategoryRow = {
  id: "category-1",
  projectId: "project-1",
  type: "TODO",
  name: "To do",
  order: 0,
  createdAt: new Date("2023-01-01T09:00:00.000Z"),
  updatedAt: new Date("2023-01-01T09:00:00.000Z"),
};

const projectRow: ProjectRow = {
  id: "project-1",
  name: "JIRA Clone",
  description: "Software project",
  image: "/images/projects/1.svg",
  createdAt: new Date("2023-01-01T10:00:00.000Z"),
  updatedAt: new Date("2023-01-02T10:00:00.000Z"),
  users: [userRow],
  categories: [
    {
      ...categoryRow,
      issues: [
        {
          id: "issue-1",
          name: "Add dark mode",
          priority: priorityRow,
          createdAt: new Date("2022-01-18T11:00:00.000Z"),
          reporter: userRow,
          asignee: userRow,
        },
      ],
    },
  ],
};

const summaryRow: ProjectSummaryRow = {
  id: "project-1",
  name: "JIRA Clone",
  description: "Software project",
  image: "/images/projects/1.svg",
  createdAt: new Date("2023-01-01T10:00:00.000Z"),
};

const summarySelect = {
  id: true,
  name: true,
  description: true,
  image: true,
  createdAt: true,
};

const issuesOrderBy = (sort: "date" | "priority") =>
  expect.objectContaining({
    include: expect.objectContaining({
      issues: expect.objectContaining({
        orderBy:
          sort === "date"
            ? [{ createdAt: "desc" }, { priority: { order: "desc" } }]
            : [{ priority: { order: "desc" } }, { createdAt: "desc" }],
      }),
    }),
  });

beforeEach(() => {
  vi.resetAllMocks();
});

describe("getProject", () => {
  it("returns null when the project does not exist", async () => {
    dbMock.project.findUnique.mockResolvedValue(null);

    await expect(
      getProject("missing", { sortIssuesBy: "date" })
    ).resolves.toBeNull();
  });

  it("orders the issues by date first, then by priority", async () => {
    dbMock.project.findUnique.mockResolvedValue(projectRow);

    await getProject("project-1", { sortIssuesBy: "date" });

    expect(dbMock.project.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "project-1" },
        include: expect.objectContaining({
          users: { orderBy: { name: "asc" } },
          categories: issuesOrderBy("date"),
        }),
      })
    );
  });

  it("orders the issues by priority first, then by date", async () => {
    dbMock.project.findUnique.mockResolvedValue(projectRow);

    await getProject("project-1", { sortIssuesBy: "priority" });

    expect(dbMock.project.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "project-1" },
        include: expect.objectContaining({
          categories: issuesOrderBy("priority"),
        }),
      })
    );
  });

  it("maps the row to a domain project", async () => {
    dbMock.project.findUnique.mockResolvedValue(projectRow);

    const project = await getProject("project-1", { sortIssuesBy: "date" });

    expect(project).toMatchObject({
      id: "project-1",
      name: "JIRA Clone",
      description: "Software project",
      image: "/images/projects/1.svg",
      users: [userRow],
      categories: [
        {
          id: "category-1",
          name: "To do",
          type: "TODO",
          order: 0,
          issues: [
            {
              id: "issue-1",
              name: "Add dark mode",
              priority: priorityRow,
              reporter: userRow,
              asignee: userRow,
              comments: [],
            },
          ],
        },
      ],
    });
  });

  it("describes a project without a description as an empty string", async () => {
    dbMock.project.findUnique.mockResolvedValue({
      ...projectRow,
      description: null,
    });

    const project = await getProject("project-1", { sortIssuesBy: "date" });

    expect(project?.description).toBe("");
  });
});

describe("getProjectSummary", () => {
  it("returns null when the project does not exist", async () => {
    dbMock.project.findUnique.mockResolvedValue(null);

    await expect(getProjectSummary("missing")).resolves.toBeNull();
  });

  it("asks only for the fields the project header shows", async () => {
    dbMock.project.findUnique.mockResolvedValue(summaryRow);

    await getProjectSummary("project-1");

    expect(dbMock.project.findUnique).toHaveBeenCalledWith({
      where: { id: "project-1" },
      select: summarySelect,
    });
  });

  it("maps the row and falls back to an empty description", async () => {
    dbMock.project.findUnique.mockResolvedValue({
      ...summaryRow,
      description: null,
    });

    const summary = await getProjectSummary("project-1");

    expect(summary).toMatchObject({
      id: "project-1",
      name: "JIRA Clone",
      description: "",
      image: "/images/projects/1.svg",
    });
    expect(summary?.createdAt).toBeTypeOf("number");
  });
});

describe("getProjectsSummary", () => {
  it("returns an empty list when the user has no project", async () => {
    dbMock.project.findMany.mockResolvedValue([]);

    await expect(getProjectsSummary("user-1")).resolves.toEqual([]);
  });

  it("asks only for the projects the user belongs to, oldest first", async () => {
    dbMock.project.findMany.mockResolvedValue([summaryRow]);

    await getProjectsSummary("user-1");

    expect(dbMock.project.findMany).toHaveBeenCalledWith({
      where: { users: { some: { id: "user-1" } } },
      select: summarySelect,
      orderBy: { createdAt: "asc" },
    });
  });

  it("maps every project to a summary", async () => {
    dbMock.project.findMany.mockResolvedValue([
      summaryRow,
      {
        ...summaryRow,
        id: "project-2",
        name: "Second project",
        description: null,
      },
    ]);

    const summaries = await getProjectsSummary("user-1");

    expect(summaries).toMatchObject([
      { id: "project-1", name: "JIRA Clone", description: "Software project" },
      { id: "project-2", name: "Second project", description: "" },
    ]);
  });
});

describe("createProject", () => {
  const input = {
    name: "New project",
    description: "A project",
    image: "/images/projects/2.svg",
    userIds: ["user-1", "user-2"],
    categories: [
      { type: "TODO" as const, name: "To do", order: 0, issues: [] },
      { type: "IN_PROGRESS" as const, name: "In progress", order: 1, issues: [] },
      { type: "DONE" as const, name: "Done", order: 2, issues: [] },
    ],
  };

  it("creates the project with its members and board columns", async () => {
    dbMock.project.create.mockResolvedValue(projectRow);

    await createProject(input);

    expect(dbMock.project.create).toHaveBeenCalledWith({
      data: {
        name: "New project",
        description: "A project",
        image: "/images/projects/2.svg",
        categories: {
          create: [
            { name: "To do", type: "TODO", order: 0 },
            { name: "In progress", type: "IN_PROGRESS", order: 1 },
            { name: "Done", type: "DONE", order: 2 },
          ],
        },
        users: {
          connect: [{ id: "user-1" }, { id: "user-2" }],
        },
      },
      include: { categories: true, users: true },
    });
  });
});

describe("deleteProject", () => {
  it("deletes the project by id", async () => {
    dbMock.project.delete.mockResolvedValue(projectRow);

    await deleteProject("project-1");

    expect(dbMock.project.delete).toHaveBeenCalledWith({
      where: { id: "project-1" },
    });
  });
});
