import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ActionFunctionArgs } from "react-router";
import { updateIssue } from "@infrastructure/db/issue";
import { action } from "./$issueId";

vi.mock("@infrastructure/db/issue", () => ({
  getIssue: vi.fn(),
  updateIssue: vi.fn(),
  deleteIssue: vi.fn(),
}));
vi.mock("@infrastructure/db/comment", () => ({ deleteComment: vi.fn() }));

const updateIssueMock = vi.mocked(updateIssue);

const ISSUE_ID = "4db55cbf-222d-424a-b23b-08e61534c706";
const ISSUE_URL = `http://localhost/projects/jira-clone/board/issue/${ISSUE_ID}`;

const createFormData = (): FormData => {
  const formData = new FormData();
  formData.set("_action", "update");
  formData.set("title", "An updated issue");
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
    params: { projectId: "jira-clone", issueId: ISSUE_ID },
  } as unknown as ActionFunctionArgs);

  return result as Response;
};

describe("update issue action", () => {
  beforeEach(() => {
    updateIssueMock.mockClear();
  });

  it("updates the issue and redirects with the canonical sort of a mixed-case URL", async () => {
    const response = await runAction("?sortBy=pRiOrItY");

    expect(updateIssueMock).toHaveBeenCalledTimes(1);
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
