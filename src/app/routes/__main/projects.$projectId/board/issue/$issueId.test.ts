import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ActionFunction, ActionFunctionArgs } from "react-router";
import { userMock1 } from "@domain/user";
import type { UpdateIssueInputData } from "@infrastructure/db/issue";
import { action } from "./$issueId";
import type { ActionData } from "./$issueId";
import { action as calendarAction } from "@app/routes/__main/projects.$projectId/calendar/issue/$issueId";

const db = vi.hoisted(() => ({
  getIssue: vi.fn(),
  updateIssue: vi.fn(),
  deleteIssue: vi.fn(),
  deleteComment: vi.fn(),
}));

vi.mock("@infrastructure/db/issue", () => ({
  getIssue: db.getIssue,
  updateIssue: db.updateIssue,
  deleteIssue: db.deleteIssue,
}));

vi.mock("@infrastructure/db/comment", () => ({
  deleteComment: db.deleteComment,
}));

const PROJECT_ID = "project-1";
const ISSUE_ID = "issue-1";

const post = (url: string, fields: Record<string, string>): Request =>
  new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(fields).toString(),
  });

/** Runs a route action the way React Router calls it, for the given address. */
const callAction = (
  routeAction: ActionFunction,
  url: string,
  fields: Record<string, string>
): Promise<unknown> =>
  Promise.resolve(
    routeAction({
      request: post(url, fields),
      params: { projectId: PROJECT_ID, issueId: ISSUE_ID },
    } as unknown as ActionFunctionArgs)
  );

/** The wrapper `json()` hands a route action's body back in, rather than a Response. */
interface DataResult<T> {
  data: T;
  init: { status: number } | null;
}

const issueUrl = (page: "board" | "calendar", search: string): string =>
  `http://localhost/projects/${PROJECT_ID}/${page}/issue/${ISSUE_ID}${search}`;

const updateFields = (): Record<string, string> => ({
  _action: "update",
  title: "Ship the beta",
  description: "The beta goes out on the fourth",
  status: "TODO",
  priority: "low",
  asignee: userMock1.id,
  reporter: userMock1.id,
  comments: "[]",
  dueDate: "2027-05-04",
});

describe("issue panel action", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns to the page the panel was opened from, keeping the view it was showing", async () => {
    const fromCalendar = (await callAction(
      calendarAction,
      issueUrl("calendar", "?month=2027-05"),
      updateFields()
    )) as Response;

    expect(fromCalendar.status).toBe(302);
    expect(fromCalendar.headers.get("Location")).toBe(
      `/projects/${PROJECT_ID}/calendar?month=2027-05`
    );
    expect(db.updateIssue).toHaveBeenCalledTimes(1);
    expect(db.deleteIssue).not.toHaveBeenCalled();

    const fromBoard = (await callAction(
      action,
      issueUrl("board", "?sortBy=dueDate"),
      updateFields()
    )) as Response;

    expect(fromBoard.status).toBe(302);
    expect(fromBoard.headers.get("Location")).toBe(`/projects/${PROJECT_ID}/board?sortBy=dueDate`);
  });

  it("returns a deleted comment to the issue on the calendar's own path", async () => {
    const response = (await callAction(calendarAction, issueUrl("calendar", "?month=2027-05"), {
      _action: "deleteComment",
      commentId: "comment-1",
    })) as Response;

    expect(response.status).toBe(202);
    expect(response.headers.get("Location")).toBe(
      `/projects/${PROJECT_ID}/calendar/issue/${ISSUE_ID}?month=2027-05`
    );
    expect(db.deleteComment).toHaveBeenCalledWith("comment-1");
  });

  it("refuses a blank title on the calendar's own path too", async () => {
    const response = (await callAction(calendarAction, issueUrl("calendar", "?month=2027-05"), {
      ...updateFields(),
      title: "   ",
    })) as DataResult<ActionData>;

    expect(response.init).toEqual({ status: 400 });
    expect(response.data).toEqual({ errors: { name: "Title is required" } });
    expect(db.updateIssue).not.toHaveBeenCalled();
  });
});

/** The input the save handed the database, once it has been called. */
const savedIssue = (): UpdateIssueInputData =>
  db.updateIssue.mock.calls[0][0] as UpdateIssueInputData;

describe("the day the save writes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("writes the exact day the form submitted", async () => {
    await callAction(action, issueUrl("board", ""), {
      ...updateFields(),
      dueDate: "2026-12-03",
    });

    expect(savedIssue()).toMatchObject({
      id: ISSUE_ID,
      dueDate: Date.UTC(2026, 11, 3),
    });
  });

  it("refuses a day that does not exist rather than rolling it into the next month", async () => {
    await callAction(action, issueUrl("board", ""), {
      ...updateFields(),
      dueDate: "2024-02-30",
    });

    expect(savedIssue().dueDate).toBeUndefined();
  });

  it("still takes a legitimate leap day", async () => {
    await callAction(action, issueUrl("board", ""), {
      ...updateFields(),
      dueDate: "2024-02-29",
    });

    expect(savedIssue().dueDate).toBe(Date.UTC(2024, 1, 29));
  });
});
