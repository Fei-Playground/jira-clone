import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it } from "vitest";
import { createRoutesStub } from "react-router";
import { projectMock1 } from "@domain/project";
import { BoardView } from "./board.view";

// jsdom has no EventSource, which the board's live-update subscriptions use.
class FakeEventSource {
  constructor(public url: string) {}

  addEventListener(): void {}

  removeEventListener(): void {}

  close(): void {}
}

beforeAll(() => {
  Object.defineProperty(globalThis, "EventSource", {
    value: FakeEventSource,
    configurable: true,
    writable: true,
  });
});

const renderBoard = (pageContent?: JSX.Element) => {
  const Stub = createRoutesStub([
    {
      path: "/projects/:projectId/board",
      Component: () => (
        <>
          <BoardView project={projectMock1} />
          {pageContent}
        </>
      ),
      children: [
        {
          path: "issue/new",
          Component: () => <h1>Create issue</h1>,
        },
      ],
    },
  ]);

  return render(<Stub initialEntries={["/projects/jira-clone/board"]} />);
};

const createIssueView = () =>
  screen.queryByRole("heading", { name: "Create issue" });

describe("comment count badge", () => {
  it("shows the number of comments of every issue that has comments", () => {
    renderBoard();

    const badges = screen.getAllByTitle(/\d+ comments?$/);

    expect(badges.map((badge) => badge.getAttribute("title"))).toEqual([
      "2 comments",
      "2 comments",
      "1 comment",
    ]);
    expect(within(badges[0]).getByText("2")).toBeInTheDocument();
    expect(within(badges[2]).getByText("1")).toBeInTheDocument();
    // An issue without comments carries no badge at all
    expect(screen.queryByTitle("0 comments")).not.toBeInTheDocument();
  });
});

describe("create issue shortcut", () => {
  it("opens the create issue view when C is pressed", async () => {
    const user = userEvent.setup();
    renderBoard();

    await user.keyboard("c");

    expect(createIssueView()).toBeInTheDocument();
  });

  it("opens the create issue view with Shift+N", async () => {
    const user = userEvent.setup();
    renderBoard();

    await user.keyboard("{Shift>}N{/Shift}");

    expect(createIssueView()).toBeInTheDocument();
  });

  it("ignores keys that are not shortcuts", async () => {
    const user = userEvent.setup();
    renderBoard();

    await user.keyboard("x");
    await user.keyboard("{Shift>}A{/Shift}");

    expect(createIssueView()).not.toBeInTheDocument();
  });

  it("ignores the shortcut while typing in a text field", async () => {
    const user = userEvent.setup();
    renderBoard();

    const search = screen.getByPlaceholderText("Filter issues");
    await user.click(search);
    await user.keyboard("c");

    expect(search).toHaveValue("c");
    expect(createIssueView()).not.toBeInTheDocument();
  });

  it("ignores the shortcut from any kind of text entry field", async () => {
    const user = userEvent.setup();
    renderBoard(
      <>
        <textarea aria-label="Comment" />
        <select aria-label="Assignee">
          <option>Tester</option>
        </select>
        <div aria-label="Description" contentEditable />
      </>
    );

    const description = screen.getByLabelText("Description");
    // jsdom does not implement contenteditable, so mark it the way a browser would
    Object.defineProperty(description, "isContentEditable", {
      value: true,
      configurable: true,
    });

    for (const field of [
      screen.getByLabelText("Comment"),
      screen.getByLabelText("Assignee"),
      description,
    ]) {
      field.focus();
      await user.keyboard("c");
    }

    expect(createIssueView()).not.toBeInTheDocument();
  });

  it("ignores the shortcut when a modifier key is held", async () => {
    const user = userEvent.setup();
    renderBoard();

    await user.keyboard("{Control>}c{/Control}");
    await user.keyboard("{Meta>}c{/Meta}");
    await user.keyboard("{Alt>}c{/Alt}");

    expect(createIssueView()).not.toBeInTheDocument();
  });

  it("ignores the shortcut while the issue panel is open", async () => {
    const user = userEvent.setup();
    renderBoard(<div role="dialog" aria-label="Issue panel" />);

    await user.keyboard("c");

    expect(createIssueView()).not.toBeInTheDocument();
  });
});
