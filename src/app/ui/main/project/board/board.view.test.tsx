import { beforeAll, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { Category, CategoryType, categoryTypeDict } from "@domain/category";
import { Issue } from "@domain/issue";
import { priorityLow } from "@domain/priority";
import { Project } from "@domain/project";
import { userMock1 } from "@domain/user";
import { BoardView } from "./board.view";
import { ToggleOverdue } from "./toggle-overdue";

const DAY = 24 * 60 * 60 * 1000;

/** The day boundary the board compares due dates against. */
const startOfToday = (): number => {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
};

const buildIssue = (name: string, dueDate?: number): Issue => ({
  // The card prints the first segment of the id, so it must not spell the name.
  id: name.replace(/[\s:]/g, "-"),
  name,
  reporter: userMock1,
  asignee: userMock1,
  comments: [],
  priority: priorityLow,
  dueDate,
  createdAt: startOfToday(),
  updatedAt: startOfToday(),
});

const buildCategory = (type: CategoryType, issues: Issue[]): Category => ({
  id: type,
  type,
  name: categoryTypeDict[type],
  issues,
  order: 0,
});

const OVERDUE_TODO = "Overdue: refresh the onboarding checklist";
const DUE_TODAY_TODO = "Due today: review the release notes";
const FUTURE_TODO = "Upcoming: plan the Q3 roadmap";
const UNDATED_TODO = "Undated: polish the empty states";
const FUTURE_IN_PROGRESS = "Upcoming: migrate the database";
const UNDATED_IN_PROGRESS = "Undated: audit the log output";
const OVERDUE_DONE = "Overdue: rotate the signing keys";

const buildProject = (): Project => ({
  id: "project-1",
  name: "Project 1",
  description: "Project used by the board tests",
  users: [userMock1],
  image: "",
  createdAt: startOfToday(),
  categories: [
    buildCategory("TODO", [
      buildIssue(OVERDUE_TODO, startOfToday() - DAY),
      buildIssue(DUE_TODAY_TODO, startOfToday()),
      buildIssue(FUTURE_TODO, startOfToday() + DAY),
      buildIssue(UNDATED_TODO),
    ]),
    buildCategory("IN_PROGRESS", [
      buildIssue(FUTURE_IN_PROGRESS, startOfToday() + 2 * DAY),
      buildIssue(UNDATED_IN_PROGRESS),
    ]),
    buildCategory("DONE", [buildIssue(OVERDUE_DONE, startOfToday() - 5 * DAY)]),
  ],
});

const renderBoard = (project: Project = buildProject()) => {
  const Stub = createRoutesStub([
    {
      path: "/",
      Component: () => <BoardView project={project} />,
      action: async () => ({ status: 200 }),
    },
  ]);

  return render(<Stub />);
};

const overdueToggle = (): HTMLElement =>
  screen.getByRole("button", { name: "Show only overdue issues" });

/** The header row of a column, reached through its "add issue" link. */
const columnHeader = (categoryName: string): HTMLElement =>
  screen
    .getByLabelText(`Add new ${categoryName} issue`)
    .closest("div") as HTMLElement;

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

describe("BoardView overdue filter", () => {
  it("shows every issue of every column while the filter is off", () => {
    renderBoard();

    [
      OVERDUE_TODO,
      DUE_TODAY_TODO,
      FUTURE_TODO,
      UNDATED_TODO,
      FUTURE_IN_PROGRESS,
      UNDATED_IN_PROGRESS,
      OVERDUE_DONE,
    ].forEach((name) => expect(screen.getByText(name)).toBeInTheDocument());

    expect(
      within(columnHeader("To do")).getByText("( 4 )")
    ).toBeInTheDocument();
    expect(
      within(columnHeader("In progress")).getByText("( 2 )")
    ).toBeInTheDocument();
    expect(within(columnHeader("Done")).getByText("( 1 )")).toBeInTheDocument();
    expect(screen.queryByText("No issues found")).toBeNull();
    expect(overdueToggle()).toHaveAttribute("aria-pressed", "false");
  });

  it("keeps only the issues whose due date has passed once the toggle is on", () => {
    renderBoard();

    fireEvent.click(overdueToggle());

    expect(screen.getByText(OVERDUE_TODO)).toBeInTheDocument();
    expect(screen.getByText(OVERDUE_DONE)).toBeInTheDocument();
    [
      DUE_TODAY_TODO,
      FUTURE_TODO,
      UNDATED_TODO,
      FUTURE_IN_PROGRESS,
      UNDATED_IN_PROGRESS,
    ].forEach((name) => expect(screen.queryByText(name)).toBeNull());
    expect(overdueToggle()).toHaveAttribute("aria-pressed", "true");
  });

  it("counts the cards each column is showing, and empties the ones left with none", () => {
    renderBoard();

    fireEvent.click(overdueToggle());

    expect(
      within(columnHeader("To do")).getByText("( 1 )")
    ).toBeInTheDocument();
    expect(within(columnHeader("Done")).getByText("( 1 )")).toBeInTheDocument();
    expect(within(columnHeader("To do")).queryByText("( 4 )")).toBeNull();

    const inProgressHeader = columnHeader("In progress");
    expect(within(inProgressHeader).queryByText(/\(\s*\d+\s*\)/)).toBeNull();
    expect(within(inProgressHeader).queryByText("( 0 )")).toBeNull();
    expect(screen.getAllByText("No issues found")).toHaveLength(1);
  });

  it("narrows further by the issue search instead of widening the list", () => {
    renderBoard();

    fireEvent.click(overdueToggle());
    fireEvent.change(screen.getByPlaceholderText("Filter issues"), {
      target: { value: "rotate" },
    });

    expect(screen.getByText(OVERDUE_DONE)).toBeInTheDocument();
    expect(screen.queryByText(OVERDUE_TODO)).toBeNull();
    expect(screen.getAllByText("No issues found")).toHaveLength(2);
  });

  it("refuses to render the toggle without the project store it reads", () => {
    expect(() => render(<ToggleOverdue />)).toThrow(
      "Project context not found"
    );
  });

  it("brings every issue back when the toggle is switched off again", () => {
    renderBoard();
    const toggle = overdueToggle();

    fireEvent.click(toggle);
    expect(toggle.className).toContain("bg-background-brand-subtlest");

    fireEvent.click(toggle);

    [OVERDUE_TODO, FUTURE_TODO, UNDATED_TODO, OVERDUE_DONE].forEach((name) =>
      expect(screen.getByText(name)).toBeInTheDocument()
    );
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(toggle.className).toContain("bg-background-neutral");
    expect(toggle.className).not.toContain("bg-background-brand-subtlest");
  });
});
