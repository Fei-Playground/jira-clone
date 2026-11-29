import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRoutesStub, data as json, useLoaderData } from "react-router";
import { Category, CategoryType, categoryTypeDict } from "@domain/category";
import { Issue } from "@domain/issue";
import { priorityLow } from "@domain/priority";
import { Project } from "@domain/project";
import { userMock1 } from "@domain/user";
import { UserContextProvider } from "@app/store/user.store";
import {
  action as issueAction,
  loader as issueLoader,
} from "@app/routes/__main/projects.$projectId/board/issue/$issueId";
import NewIssueRoute, {
  action as newIssueAction,
} from "@app/routes/__main/projects.$projectId/board/issue/new";
import { BoardView } from "../board.view";
import { IssuePanel } from "./issue-panel.view";

const TODAY = Date.UTC(2026, 11, 1);
const ISSUE_ID = "issue-1";
const ISSUE_NAME = "Chase the vendor invoice";

/** The day the database holds, which every mocked read serves back. */
let storedDueDate: number | undefined;

const db = vi.hoisted(() => ({
  getIssue: vi.fn(),
  updateIssue: vi.fn(),
  deleteIssue: vi.fn(),
  createIssue: vi.fn(),
}));

vi.mock("@infrastructure/db/issue", () => ({
  getIssue: db.getIssue,
  updateIssue: db.updateIssue,
  deleteIssue: db.deleteIssue,
  createIssue: db.createIssue,
}));

vi.mock("@infrastructure/db/comment", () => ({ deleteComment: vi.fn() }));

const buildIssue = (): Issue => ({
  id: ISSUE_ID,
  name: ISSUE_NAME,
  reporter: userMock1,
  asignee: userMock1,
  comments: [],
  priority: priorityLow,
  dueDate: storedDueDate,
  createdAt: TODAY,
  updatedAt: TODAY,
});

const buildCategory = (type: CategoryType): Category => ({
  id: type,
  type,
  name: categoryTypeDict[type],
  issues: [buildIssue()],
  order: 0,
});

/** The board as a fresh loader would serve it, with the day the save stored. */
const buildProject = (): Project => ({
  id: "project-1",
  name: "Project 1",
  description: "Project the issue panel opens over",
  users: [userMock1],
  image: "",
  createdAt: TODAY,
  categories: [buildCategory("TODO")],
});

const BoardRoute = (): JSX.Element => {
  const { project } = useLoaderData() as { project: Project };

  return <BoardView project={project} />;
};

const PanelRoute = (): JSX.Element => {
  const { issue } = useLoaderData() as { issue: Issue };

  return <IssuePanel issue={issue} />;
};

/** The panel, opened over the board it was reached from. */
const renderPanelOverBoard = (issuePath = `issue/${ISSUE_ID}`) => {
  const Stub = createRoutesStub([
    {
      path: "/projects/:projectId/board",
      Component: BoardRoute,
      loader: () => json({ project: buildProject() }),
      children: [
        {
          path: "issue/new",
          Component: NewIssueRoute,
          action: newIssueAction,
        },
        {
          path: "issue/:issueId",
          Component: PanelRoute,
          loader: issueLoader,
          action: issueAction,
        },
      ],
    },
  ]);

  return render(
    <UserContextProvider user={userMock1}>
      <Stub initialEntries={[`/projects/project-1/board/${issuePath}`]} />
    </UserContextProvider>
  );
};

const dueDateField = (): Promise<HTMLElement> =>
  screen.findByLabelText("Due date");

const clearButton = (): HTMLElement | null =>
  screen.queryByLabelText("Clear due date");

const acceptButton = (): HTMLElement =>
  screen.getByRole("button", { name: "Accept changes" });

/** The Accept button, or null once the save has closed the panel. */
const acceptButtonOrNull = (): HTMLElement | null =>
  screen.queryByRole("button", { name: "Accept changes" });

/** The card the board renders for the issue, found by the day it prints. */
const boardCard = (): HTMLElement =>
  screen.getByText(ISSUE_NAME).closest("li") as HTMLElement;

const typeDueDate = (value: string): void => {
  fireEvent.change(screen.getByLabelText("Due date"), { target: { value } });
};

const accept = async (): Promise<void> => {
  fireEvent.click(acceptButton());
  await waitFor(() => expect(db.updateIssue).toHaveBeenCalled());
};

/** The save settled: the panel closed and the board came back. */
const waitForBoardBack = async (): Promise<void> => {
  await waitFor(() => expect(acceptButtonOrNull()).toBeNull());
};

const reopenPanel = async (): Promise<void> => {
  fireEvent.click(screen.getByRole("link", { name: new RegExp(ISSUE_NAME) }));
  await dueDateField();
};

// jsdom ships no EventSource and the board opens the issue event stream on mount.
beforeAll(() => {
  vi.stubGlobal(
    "EventSource",
    class {
      addEventListener(): void {}
      removeEventListener(): void {}
      close(): void {}
    }
  );
});

beforeEach(() => {
  storedDueDate = undefined;
  db.getIssue.mockReset();
  db.updateIssue.mockReset();
  db.deleteIssue.mockReset();
  db.createIssue.mockReset();
  db.createIssue.mockResolvedValue("issue-2");
  db.getIssue.mockImplementation(async () => buildIssue());
  db.updateIssue.mockImplementation(async (input: { dueDate?: number }) => {
    storedDueDate = input.dueDate;
  });
});

describe("IssuePanel due date", () => {
  it("opens with the issue's stored due date in the field", async () => {
    storedDueDate = Date.UTC(2026, 11, 5);

    renderPanelOverBoard();

    expect(await dueDateField()).toHaveValue("2026-12-05");
    expect(clearButton()).toBeInTheDocument();
  });

  it("shows an issue that never had a due date as an empty field with no clear button", async () => {
    renderPanelOverBoard();

    expect(await dueDateField()).toHaveValue("");
    expect(clearButton()).toBeNull();
  });

  it("saves the exact day typed and comes back to the board showing it", async () => {
    renderPanelOverBoard();
    await dueDateField();

    typeDueDate("2026-12-03");
    await accept();

    expect(db.updateIssue).toHaveBeenCalledWith(
      expect.objectContaining({ id: ISSUE_ID, dueDate: Date.UTC(2026, 11, 3) })
    );

    // The save shows no error: the panel closes and the board comes back.
    await waitForBoardBack();
    expect(screen.queryByLabelText("Due date")).toBeNull();
    expect(boardCard()).toHaveTextContent("Dec 03, 2026");
  });

  it("holds the saved day when the panel is reopened, as a fresh loader serves it", async () => {
    renderPanelOverBoard();
    await dueDateField();

    typeDueDate("2026-12-03");
    await accept();
    await waitForBoardBack();
    await reopenPanel();

    expect(await dueDateField()).toHaveValue("2026-12-03");
    expect(clearButton()).toBeInTheDocument();
  });

  it("clears the field and the button, and the cleared day stays cleared once saved and reopened", async () => {
    storedDueDate = Date.UTC(2026, 11, 5);

    renderPanelOverBoard();
    await dueDateField();

    fireEvent.click(clearButton() as HTMLElement);

    expect(screen.getByLabelText("Due date")).toHaveValue("");
    expect(clearButton()).toBeNull();

    await accept();

    expect(db.updateIssue).toHaveBeenCalledWith(
      expect.objectContaining({ dueDate: undefined })
    );
    await waitForBoardBack();
    expect(boardCard()).not.toHaveTextContent("Dec 05, 2026");

    await reopenPanel();

    expect(await dueDateField()).toHaveValue("");
    expect(clearButton()).toBeNull();
  });

  it("posts the typed day for a new issue, through the same field", async () => {
    renderPanelOverBoard("issue/new");
    await dueDateField();

    fireEvent.change(screen.getByPlaceholderText("Write the title"), {
      target: { value: "Plan the Q3 roadmap" },
    });
    typeDueDate("2026-12-03");
    fireEvent.click(acceptButton());

    await waitFor(() => expect(db.createIssue).toHaveBeenCalled());
    expect(db.createIssue).toHaveBeenCalledWith(
      expect.objectContaining({ dueDate: Date.UTC(2026, 11, 3) })
    );
    expect(db.updateIssue).not.toHaveBeenCalled();
    await waitForBoardBack();
  });

  it("never lets a day that does not exist reach the save path", async () => {
    storedDueDate = Date.UTC(2026, 11, 5);

    renderPanelOverBoard();
    await dueDateField();

    typeDueDate("2024-02-30");

    // The field refuses the impossible day rather than holding a rolled-forward one.
    expect(screen.getByLabelText("Due date")).toHaveValue("");
    expect(clearButton()).toBeNull();

    await accept();

    expect(db.updateIssue).toHaveBeenCalledWith(
      expect.objectContaining({ dueDate: undefined })
    );
    expect(boardCard()).not.toHaveTextContent("Mar 01, 2024");
  });
});
