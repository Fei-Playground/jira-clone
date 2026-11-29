import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ActionFunctionArgs } from "react-router";
import { createIssue } from "@infrastructure/db/issue";
import { action } from "./new";

vi.mock("@infrastructure/db/issue", () => ({ createIssue: vi.fn() }));

const createIssueMock = vi.mocked(createIssue);

const ISSUE_URL = "http://localhost/projects/jira-clone/board/issue/new";

const createFormData = (): FormData => {
  const formData = new FormData();
  formData.set("_action", "create");
  formData.set("title", "A new issue");
  formData.set("description", "");
  formData.set("status", "todo");
  formData.set("priority", "low");
  formData.set("asignee", "user-1");
  formData.set("reporter", "user-1");
  formData.set("comments", "[]");

  return formData;
};

const runAction = async (search: string): Promise<Response> => {
  const result = await action({
    request: new Request(`${ISSUE_URL}${search}`, {
      method: "POST",
      body: createFormData(),
    }),
    params: { projectId: "jira-clone" },
  } as unknown as ActionFunctionArgs);

  return result as Response;
};

describe("create issue action", () => {
  beforeEach(() => {
    createIssueMock.mockClear();
  });

  it("creates the issue and redirects with the canonical sort of a mixed-case URL", async () => {
    const response = await runAction("?sortBy=pRiOrItY");

    expect(createIssueMock).toHaveBeenCalledTimes(1);
    expect(response.headers.get("Location")).toBe("/projects/jira-clone/board?sortBy=priority");
  });

  it("redirects with the canonical sort of an upper-case URL", async () => {
    const response = await runAction("?sortBy=PRIORITY");

    expect(response.headers.get("Location")).toBe("/projects/jira-clone/board?sortBy=priority");
  });

  it("redirects without a sort when the sort is unknown, empty or missing", async () => {
    for (const search of ["?sortBy=nope", "?sortBy=", ""]) {
      const response = await runAction(search);

      expect(response.headers.get("Location")).toBe("/projects/jira-clone/board");
    }
  });
});
