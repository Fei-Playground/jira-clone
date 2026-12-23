// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ActionFunctionArgs } from "react-router";

vi.mock("@infrastructure/db/issue", () => ({
  createIssue: vi.fn(),
  getIssue: vi.fn(),
  updateIssue: vi.fn(),
  deleteIssue: vi.fn(),
}));

import { createIssue } from "@infrastructure/db/issue";
import { action } from "./new";

const PROJECT_ID = "jira-clone";

/** The form the "create issue" panel posts, minus the title. */
const ISSUE_FORM = {
  _action: "create",
  description: "x",
  status: "1e8877a7-91dc-46de-bce0-f077ad922fc8",
  priority: "medium",
  asignee: "1c6855bf-9a0f-4a45-9641-7b7c7855c570",
  reporter: "1c6855bf-9a0f-4a45-9641-7b7c7855c570",
  comments: "[]",
};

const submitTitle = async (title: string): Promise<unknown> => {
  const body = new URLSearchParams({ ...ISSUE_FORM, title });

  return action({
    request: new Request(`http://localhost/projects/${PROJECT_ID}/board/issue/new`, {
      method: "POST",
      body,
    }),
    params: { projectId: PROJECT_ID },
    context: {},
  } as unknown as ActionFunctionArgs);
};

interface DataWithStatus {
  type: "DataWithResponseInit";
  data: unknown;
  init: { status?: number } | null;
}

/** A route's `json(data, { status })` result, read as the router would serve it. */
const readErrorResponse = (result: unknown): { status: number; body: unknown } => {
  const json = result as Partial<DataWithStatus>;

  if (json?.type !== "DataWithResponseInit") {
    throw new Error(`expected a json() response, got ${String(result)}`);
  }

  return { status: json.init?.status ?? 200, body: json.data };
};

const asRedirect = (result: unknown): Response => {
  if (!(result instanceof Response)) {
    throw new Error(`expected a redirect Response, got ${String(result)}`);
  }

  return result;
};

const expectTitleRequired = async (title: string): Promise<void> => {
  const { status, body } = readErrorResponse(await submitTitle(title));

  expect(status).toBe(400);
  expect(body).toEqual({ errors: { name: "Title is required" } });
  expect(createIssue).not.toHaveBeenCalled();
};

describe("create issue action, title validation", () => {
  beforeEach(() => {
    vi.mocked(createIssue).mockReset();
  });

  it("answers 400 and creates no issue when the title is a single newline", async () => {
    await expectTitleRequired("\n");
  });

  it("answers 400 and creates no issue when the title is a single tab", async () => {
    await expectTitleRequired("\t");
  });

  it("answers 400 and creates no issue when the title is only spaces", async () => {
    await expectTitleRequired("   ");
  });

  it("answers 400 and creates no issue when the title is empty", async () => {
    await expectTitleRequired("");
  });

  it("creates the issue and redirects to the board when the title has a visible character", async () => {
    const response = asRedirect(await submitTitle("hello"));

    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe(`/projects/${PROJECT_ID}/board`);
    expect(createIssue).toHaveBeenCalledTimes(1);
    expect(createIssue).toHaveBeenCalledWith(
      expect.objectContaining({ name: "hello", description: "x" })
    );
  });
});
