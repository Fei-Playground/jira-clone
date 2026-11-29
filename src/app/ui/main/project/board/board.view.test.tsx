import { beforeAll, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { Category, CategoryType, categoryTypeDict } from "@domain/category";
import { Issue, sortByDueDate } from "@domain/issue";
import { priorityLow } from "@domain/priority";
import { Project } from "@domain/project";
import { userMock1 } from "@domain/user";
import { formatDueDate } from "@utils/due-date";
import { BoardView } from "./board.view";
import { ToggleDueFilters } from "./toggle-due-filter";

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

const LATER_TODO = "Due later: archive the sprint notes";
const LATER_STILL_TODO = "Later still: summarise the retro";
const SOONER_TODO = "Due today: hand over the incident notes";
const RECENT_OVERDUE_TODO = "Overdue: update the runbook";
const OLDEST_OVERDUE_TODO = "Overdue: migrate the legacy export";
const LATER_IN_PROGRESS = "Due later: split the sync job";
const SOONER_IN_PROGRESS = "Due tomorrow: land the copy fixes";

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

const weekToggle = (): HTMLElement =>
  screen.getByRole("button", { name: "Show only issues due this week" });

/** The header row of a column, reached through its "add issue" link. */
const columnHeader = (categoryName: string): HTMLElement =>
  screen
    .getByLabelText(`Add new ${categoryName} issue`)
    .closest("div") as HTMLElement;

/** The card names of a column, in the order the column renders them. */
const cardNamesInColumn = (categoryName: string): string[] => {
  const column = columnHeader(categoryName).parentElement as HTMLElement;

  return Array.from(column.querySelectorAll("li p")).map(
    (name) => name.textContent ?? ""
  );
};

/** The date a card prints, reached through the issue it belongs to. */
const dueDateElementOf = (name: string, label: string): HTMLElement => {
  const card = screen.getByText(name).closest("li") as HTMLElement;

  return within(card).getByText(label);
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

  it("refuses to render the toggles without the project store they read", () => {
    expect(() => render(<ToggleDueFilters />)).toThrow(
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

/**
 * A board whose cards arrive in the opposite order to their due dates, so a
 * sorted column reads differently from an unsorted one.
 */
const buildUnsortedProject = (): Project => ({
  ...buildProject(),
  categories: [
    buildCategory("TODO", [
      buildIssue(LATER_TODO, startOfToday() + 3 * DAY),
      buildIssue(RECENT_OVERDUE_TODO, startOfToday() - DAY),
      buildIssue(SOONER_TODO, startOfToday()),
      buildIssue(OLDEST_OVERDUE_TODO, startOfToday() - 10 * DAY),
    ]),
    buildCategory("IN_PROGRESS", [
      buildIssue(LATER_IN_PROGRESS, startOfToday() + 2 * DAY),
      buildIssue(SOONER_IN_PROGRESS, startOfToday() + DAY),
    ]),
    buildCategory("DONE", []),
  ],
});

const OUT_OF_WINDOW_TODO = "Next week: renew the domain certificate";
const LAST_WEEK_DAY_TODO = "In six days: file the patent renewal";
const FIRST_WEEK_DAY_TODO = "Today: sign off the release";
const PAST_WEEK_TODO = "Yesterday: answer the vendor";
const NO_DATE_TODO = "No date: tidy the backlog";

/**
 * A board whose To do column brackets the seven-day window: the day before it,
 * its first day, its last day, the day after it, and an issue with no date.
 * The cards arrive in the opposite order to their dates, so the week filter has
 * to order them as well as narrow them.
 */
const buildWeekWindowProject = (): Project => ({
  ...buildProject(),
  categories: [
    buildCategory("TODO", [
      buildIssue(OUT_OF_WINDOW_TODO, startOfToday() + 7 * DAY),
      buildIssue(LAST_WEEK_DAY_TODO, startOfToday() + 6 * DAY),
      buildIssue(FIRST_WEEK_DAY_TODO, startOfToday()),
      buildIssue(PAST_WEEK_TODO, startOfToday() - DAY),
      buildIssue(NO_DATE_TODO),
    ]),
    buildCategory("IN_PROGRESS", []),
    buildCategory("DONE", []),
  ],
});

describe("BoardView due-date filters", () => {
  it("keeps only the issues due within the week when the week toggle is on", () => {
    renderBoard();

    fireEvent.click(weekToggle());

    [DUE_TODAY_TODO, FUTURE_TODO, FUTURE_IN_PROGRESS].forEach((name) =>
      expect(screen.getByText(name)).toBeInTheDocument()
    );
    [OVERDUE_TODO, UNDATED_TODO, UNDATED_IN_PROGRESS, OVERDUE_DONE].forEach(
      (name) => expect(screen.queryByText(name)).toBeNull()
    );
    expect(
      within(columnHeader("To do")).getByText("( 2 )")
    ).toBeInTheDocument();
    expect(
      within(columnHeader("In progress")).getByText("( 1 )")
    ).toBeInTheDocument();
    expect(screen.getAllByText("No issues found")).toHaveLength(1);
    expect(weekToggle()).toHaveAttribute("aria-pressed", "true");
  });

  it("switches between the two filters instead of combining them", () => {
    renderBoard();

    fireEvent.click(overdueToggle());
    fireEvent.click(weekToggle());

    expect(weekToggle()).toHaveAttribute("aria-pressed", "true");
    expect(overdueToggle()).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText(DUE_TODAY_TODO)).toBeInTheDocument();
    expect(screen.queryByText(OVERDUE_TODO)).toBeNull();
  });

  it("orders every column by due date, soonest first, while a filter is on", () => {
    renderBoard(buildUnsortedProject());

    expect(cardNamesInColumn("To do")).toEqual([
      LATER_TODO,
      RECENT_OVERDUE_TODO,
      SOONER_TODO,
      OLDEST_OVERDUE_TODO,
    ]);
    expect(cardNamesInColumn("In progress")).toEqual([
      LATER_IN_PROGRESS,
      SOONER_IN_PROGRESS,
    ]);

    fireEvent.click(weekToggle());

    expect(cardNamesInColumn("To do")).toEqual([SOONER_TODO, LATER_TODO]);
    expect(cardNamesInColumn("In progress")).toEqual([
      SOONER_IN_PROGRESS,
      LATER_IN_PROGRESS,
    ]);
  });

  it("orders the overdue cards too, soonest first", () => {
    renderBoard(buildUnsortedProject());

    fireEvent.click(overdueToggle());

    expect(cardNamesInColumn("To do")).toEqual([
      OLDEST_OVERDUE_TODO,
      RECENT_OVERDUE_TODO,
    ]);
  });

  it("leaves the columns in the loader's order once the filter is off again", () => {
    renderBoard(buildUnsortedProject());

    fireEvent.click(weekToggle());
    fireEvent.click(weekToggle());

    expect(cardNamesInColumn("To do")).toEqual([
      LATER_TODO,
      RECENT_OVERDUE_TODO,
      SOONER_TODO,
      OLDEST_OVERDUE_TODO,
    ]);
  });

  it("covers the seven days starting today and stops at the eighth", () => {
    renderBoard(buildWeekWindowProject());

    fireEvent.click(weekToggle());

    expect(cardNamesInColumn("To do")).toEqual([
      FIRST_WEEK_DAY_TODO,
      LAST_WEEK_DAY_TODO,
    ]);
    [PAST_WEEK_TODO, OUT_OF_WINDOW_TODO, NO_DATE_TODO].forEach((name) =>
      expect(screen.queryByText(name)).toBeNull()
    );
    expect(
      within(columnHeader("To do")).getByText("( 2 )")
    ).toBeInTheDocument();
    expect(weekToggle()).toHaveTextContent("Due this week");
    expect(overdueToggle()).toHaveTextContent("Overdue");
    expect(weekToggle()).toHaveAttribute("aria-pressed", "true");
  });
});

describe("sortByDueDate", () => {
  it("orders the dated issues soonest first and leaves the undated ones last", () => {
    const undated = buildIssue(UNDATED_TODO);
    const otherUndated = buildIssue(UNDATED_IN_PROGRESS);
    const later = buildIssue(FUTURE_TODO, startOfToday() + DAY);
    const muchLater = buildIssue(LATER_STILL_TODO, startOfToday() + 3 * DAY);
    const sooner = buildIssue(OVERDUE_TODO, startOfToday() - DAY);

    expect(
      sortByDueDate([undated, later, sooner, otherUndated, muchLater]).map(
        (issue) => issue.name
      )
    ).toEqual([
      OVERDUE_TODO,
      FUTURE_TODO,
      LATER_STILL_TODO,
      UNDATED_TODO,
      UNDATED_IN_PROGRESS,
    ]);
  });
});

describe("IssueCard due-date colour", () => {
  it("paints a date whose day has passed in the danger colour", () => {
    renderBoard();

    expect(
      dueDateElementOf(OVERDUE_TODO, formatDueDate(startOfToday() - DAY))
    ).toHaveClass("text-font-danger");
  });

  it("labels an issue due today and paints it in the warning colour", () => {
    renderBoard();

    expect(dueDateElementOf(DUE_TODAY_TODO, "Due today")).toHaveClass(
      "text-font-warning"
    );
  });

  it("keeps the exact day on an issue due today, so the short label loses nothing", () => {
    renderBoard();

    expect(dueDateElementOf(DUE_TODAY_TODO, "Due today")).toHaveAttribute(
      "title",
      formatDueDate(startOfToday())
    );
  });

  it("paints a date still ahead in the muted colour and shows the day", () => {
    renderBoard();

    expect(
      dueDateElementOf(FUTURE_TODO, formatDueDate(startOfToday() + DAY))
    ).toHaveClass("text-font-subtlest");
  });
});
