import { beforeEach, describe, expect, it, vi } from "vitest";
import { userMock1 } from "@domain/user";
import { CreateIssueInputData } from "@infrastructure/db/issue";
import { action } from "./new";

const db = vi.hoisted(() => ({
  createIssue: vi.fn(),
}));

vi.mock("@infrastructure/db/issue", () => ({
  createIssue: db.createIssue,
}));

/** The body the new-issue panel posts, with the day the person typed. */
const createRequest = (dueDate: string): Request =>
  new Request("http://localhost/projects/project-1/board/issue/new", {
    method: "POST",
    body: new URLSearchParams({
      _action: "create",
      title: "Plan the Q3 roadmap",
      description: "",
      status: "TODO",
      priority: "low",
      asignee: userMock1.id,
      reporter: userMock1.id,
      comments: "[]",
      dueDate,
    }),
  });

const postCreate = (dueDate: string) =>
  action({
    request: createRequest(dueDate),
    params: { projectId: "project-1" },
  } as unknown as Parameters<typeof action>[0]);

/** The input the save handed the database, once it has been called. */
const savedIssue = (): CreateIssueInputData =>
  db.createIssue.mock.calls[0][0] as CreateIssueInputData;

beforeEach(() => {
  db.createIssue.mockReset();
  db.createIssue.mockResolvedValue("issue-2");
});

describe("new issue route action due date", () => {
  it("refuses a day that does not exist and still takes a leap day", async () => {
    await postCreate("2024-02-30");

    expect(savedIssue().dueDate).toBeUndefined();
    expect(savedIssue().dueDate).not.toBe(Date.UTC(2024, 2, 1));

    db.createIssue.mockReset();
    db.createIssue.mockResolvedValue("issue-3");

    await postCreate("2024-02-29");

    expect(savedIssue().dueDate).toBe(Date.UTC(2024, 1, 29));
  });
});
