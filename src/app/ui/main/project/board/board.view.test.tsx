import { fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { Project } from "@domain/project";
import { Issue } from "@domain/issue";
import { Category } from "@domain/category";
import { userMock1 } from "@domain/user";
import { commentMock4, commentMock5 } from "@domain/comment";
import { priorityHigh } from "@domain/priority";
import { BoardView } from "./board.view";

vi.mock("remix-utils/sse/react", () => ({ useEventSource: () => null }));

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal("ResizeObserver", ResizeObserverStub);

const buildIssue = (
  id: string,
  name: string,
  extra: Partial<Issue>
): Issue => ({
  id,
  name,
  reporter: userMock1,
  asignee: userMock1,
  comments: [],
  priority: priorityHigh,
  createdAt: 0,
  updatedAt: 0,
  ...extra,
});

const category: Category = {
  id: "cat-1",
  type: "TODO",
  name: "To do",
  order: 0,
  issues: [
    // The board loader sends only the count, never the comment list
    buildIssue("aaaa-1", "Counted from commentCount", {
      commentCount: 3,
      comments: [],
    }),
    buildIssue("bbbb-2", "Singular", { commentCount: 1 }),
    // commentCount 0 must win over a non-empty comments list
    buildIssue("cccc-3", "Zero count", {
      commentCount: 0,
      comments: [commentMock4, commentMock5],
    }),
    // No commentCount: falls back to the length of the comments list
    buildIssue("dddd-4", "Fallback to list", {
      commentCount: undefined,
      comments: [commentMock4, commentMock5],
    }),
  ],
};

const project: Project = {
  id: "p1",
  name: "Project",
  image: "",
  users: [userMock1],
  categories: [category],
  createdAt: 0,
};

const renderBoard = () => {
  const router = createMemoryRouter(
    [
      {
        path: "/",
        element: <BoardView project={project} />,
        children: [
          { path: "issue/new", element: <div>CREATE ISSUE DIALOG</div> },
        ],
      },
    ],
    { initialEntries: ["/"] }
  );
  render(<RouterProvider router={router} />);
  return router;
};

const dialogShown = () => screen.queryByText("CREATE ISSUE DIALOG") !== null;

describe("BoardView comment badges", () => {
  it("shows each card's comment count with a matching accessible label", () => {
    renderBoard();

    const badge = (label: string) => screen.getByLabelText(label);
    expect(badge("3 comments").textContent).toBe("3");
    expect(badge("1 comment").textContent).toBe("1");
    // the fourth card falls back to comments.length (2)
    expect(badge("2 comments").textContent).toBe("2");
  });

  it("hides the badge when the comment count is 0, even if comments is non-empty", () => {
    renderBoard();

    expect(screen.queryByLabelText(/^0 comments?$/)).toBeNull();
    // 3 of the 4 cards have a count, so exactly 3 badges render
    expect(screen.getAllByLabelText(/^\d+ comments?$/)).toHaveLength(3);
  });
});

describe("BoardView 'c' shortcut", () => {
  it("opens the create-issue dialog on a plain c and prevents the default", () => {
    renderBoard();
    const notPrevented = fireEvent.keyDown(document.body, { key: "c" });

    expect(dialogShown()).toBe(true);
    expect(notPrevented).toBe(false);
  });

  it("also opens it for an uppercase C without shift (caps lock)", () => {
    renderBoard();
    fireEvent.keyDown(document.body, { key: "C" });

    expect(dialogShown()).toBe(true);
  });

  it("still opens it on Shift + N", () => {
    renderBoard();
    fireEvent.keyDown(document.body, { key: "N", shiftKey: true });

    expect(dialogShown()).toBe(true);
  });

  it.each([
    ["ctrl", { ctrlKey: true }],
    ["meta", { metaKey: true }],
    ["alt", { altKey: true }],
    ["shift", { shiftKey: true }],
    ["a held key (repeat)", { repeat: true }],
  ])("ignores c with %s", (_label, modifiers) => {
    renderBoard();
    fireEvent.keyDown(document.body, { key: "c", ...modifiers });

    expect(dialogShown()).toBe(false);
  });

  it("ignores other plain keys", () => {
    renderBoard();
    fireEvent.keyDown(document.body, { key: "x" });

    expect(dialogShown()).toBe(false);
  });

  it("ignores c typed in the search input", () => {
    renderBoard();
    const input = screen.getAllByRole("textbox")[0];
    fireEvent.keyDown(input, { key: "c" });

    expect(dialogShown()).toBe(false);
  });

  it.each([
    ["textarea", () => document.createElement("textarea")],
    ["select", () => document.createElement("select")],
    [
      "contenteditable",
      () => {
        const el = document.createElement("div");
        el.setAttribute("contenteditable", "true");
        return el;
      },
    ],
    [
      "dialog",
      () => {
        const el = document.createElement("div");
        el.setAttribute("role", "dialog");
        return el;
      },
    ],
    [
      "alertdialog",
      () => {
        const el = document.createElement("div");
        el.setAttribute("role", "alertdialog");
        return el;
      },
    ],
    [
      "menu",
      () => {
        const el = document.createElement("div");
        el.setAttribute("role", "menu");
        return el;
      },
    ],
    [
      "listbox",
      () => {
        const el = document.createElement("div");
        el.setAttribute("role", "listbox");
        return el;
      },
    ],
  ])("ignores c pressed inside a %s", (_label, build) => {
    renderBoard();
    const host = build();
    const inner = document.createElement("button");
    host.appendChild(inner);
    document.body.appendChild(host);

    fireEvent.keyDown(inner, { key: "c" });
    host.remove();

    expect(dialogShown()).toBe(false);
  });

  it("ignores a keydown another handler already handled", () => {
    renderBoard();
    const handled = (e: Event) => e.preventDefault();
    document.addEventListener("keydown", handled);
    fireEvent.keyDown(document.body, { key: "c" });
    document.removeEventListener("keydown", handled);

    expect(dialogShown()).toBe(false);
  });

  it("tells the user about the shortcut", () => {
    renderBoard();

    expect(
      screen.getByText((_, el) =>
        Boolean(
          el?.tagName === "SPAN" &&
          el.textContent?.replace(/\s+/g, " ").trim() ===
            "Press C or Shift + N to create a new issue"
        )
      )
    ).toBeTruthy();
  });
});
