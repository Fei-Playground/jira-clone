// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createIssue, updateIssue } from "@infrastructure/db/issue";
import { action as updateAction } from "@app/routes/__main/projects.$projectId/board/issue/$issueId";
import { action as createAction } from "@app/routes/__main/projects.$projectId/board/issue/new";

// The route actions' own test: the database write is the boundary they call, so
// it is replaced by a recorder and the panel's form payload is the real one.
vi.mock("@infrastructure/db/issue", () => ({
  getIssue: vi.fn(),
  createIssue: vi.fn(async () => "created-issue-id"),
  updateIssue: vi.fn(async () => undefined),
  deleteIssue: vi.fn(async () => undefined),
  deleteComment: vi.fn(async () => undefined),
}));

const update = vi.mocked(updateIssue);
const create = vi.mocked(createIssue);

const DAY_2026_12_22 = Date.UTC(2026, 11, 22);

const params = { projectId: "jira-clone", issueId: "issue-1" };

/** The payload the issue panel submits, as the browser would send it. */
const panelForm = (operation: string, dueDate?: string): FormData => {
  const formData = new FormData();
  formData.set("_action", operation);
  formData.set("title", "Wire the board");
  formData.set("description", "");
  formData.set("status", "category-todo");
  formData.set("priority", "low");
  formData.set("asignee", "user-1");
  formData.set("reporter", "user-1");
  formData.set("comments", "[]");
  if (dueDate !== undefined) formData.set("dueDate", dueDate);

  return formData;
};

type Action = typeof updateAction;

const submit = async (
  action: Action,
  formData: FormData,
  path = "/projects/jira-clone/board/issue/issue-1"
): Promise<void> => {
  const request = new Request(`http://localhost${path}`, {
    method: "POST",
    body: formData,
  });

  await action({
    request,
    params,
    context: {},
  } as unknown as Parameters<Action>[0]);
};

/** The input data the action handed to the database write. */
const updateInput = (): { id: string; dueDate?: number } => {
  const [input] = update.mock.calls[0];
  return input as unknown as { id: string; dueDate?: number };
};

const createInput = (): { dueDate?: number } => {
  const [input] = create.mock.calls[0];
  return input as unknown as { dueDate?: number };
};

describe("saving an issue from the panel", () => {
  beforeEach(() => {
    update.mockClear();
    create.mockClear();
  });

  it("saves the date chosen in the due date field on an existing issue", async () => {
    await submit(updateAction, panelForm("update", "2026-12-22"));

    expect(update).toHaveBeenCalledTimes(1);
    expect(updateInput().id).toBe("issue-1");
    expect(updateInput().dueDate).toBe(DAY_2026_12_22);
  });

  it("clears the due date when the field is emptied", async () => {
    await submit(updateAction, panelForm("update", ""));

    expect(update).toHaveBeenCalledTimes(1);
    expect(updateInput().dueDate).toBeUndefined();
  });

  it("saves no due date when the panel sends no date at all", async () => {
    await submit(updateAction, panelForm("update"));

    expect(update).toHaveBeenCalledTimes(1);
    expect(updateInput().dueDate).toBeUndefined();
  });

  it("saves the date chosen in the due date field on a new issue", async () => {
    await submit(
      createAction,
      panelForm("create", "2026-12-22"),
      "/projects/jira-clone/board/issue/new"
    );

    expect(create).toHaveBeenCalledTimes(1);
    expect(createInput().dueDate).toBe(DAY_2026_12_22);
  });

  it("creates the issue without a due date when the field is empty", async () => {
    await submit(createAction, panelForm("create", ""), "/projects/jira-clone/board/issue/new");

    expect(create).toHaveBeenCalledTimes(1);
    expect(createInput().dueDate).toBeUndefined();
  });
});
