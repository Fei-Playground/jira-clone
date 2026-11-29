import { describe, expect, it } from "vitest";
import "@testing-library/jest-dom/vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { createRoutesStub, useLocation } from "react-router";
import { Category, CategoryType, categoryTypeDict } from "@domain/category";
import { Issue, startOfToday } from "@domain/issue";
import { priorityLow } from "@domain/priority";
import { Project } from "@domain/project";
import { userMock1 } from "@domain/user";
import { UserContextProvider } from "@app/store/user.store";
import CalendarIssueRoute from "@app/routes/__main/projects.$projectId/calendar/issue/$issueId";
import { currentMonth, formatMonth, toMonthKey } from "@utils/calendar";
import { toDueDateInputValue } from "@utils/due-date";
import { CalendarView } from "./calendar.view";

const DAY = 24 * 60 * 60 * 1000;

/** Midnight UTC of a fixed day, so the grid these tests read never moves. */
const utcDay = (year: number, month: number, day: number): number =>
  Date.UTC(year, month - 1, day);

const CALENDAR_PATH = "/projects/project-1/calendar";

const calendarUrl = (month: string): string =>
  `${CALENDAR_PATH}?month=${month}`;

const MONTH = "2027-05";
/** A month the fixture's issues are not due in, so the calendar holds nothing. */
const EMPTY_MONTH = "2027-07";

const SHIP_BETA = "Ship the beta";
const RETIRE_LEGACY = "Retire the legacy job";
const SWAP_QUEUE = "Swap the build queue";
const TIDY_BACKLOG = "Tidy the backlog";
const REVIEW_RETRO = "Review the retro notes";
const PAST_AUDIT = "Close the audit";
const NEXT_RELEASE = "Announce the release";

const buildIssue = (name: string, dueDate?: number): Issue => ({
  // The panel prints the issue id, so it must not spell the name as well.
  id: `issue-${name.replace(/[\s:]/g, "-").toLowerCase()}`,
  name,
  reporter: userMock1,
  asignee: userMock1,
  comments: [],
  priority: priorityLow,
  dueDate,
  createdAt: utcDay(2026, 11, 1),
  updatedAt: utcDay(2026, 11, 1),
});

const buildCategory = (type: CategoryType, issues: Issue[]): Category => ({
  id: type,
  type,
  name: categoryTypeDict[type],
  issues,
  order: 0,
});

const buildProject = (categories: Category[]): Project => ({
  id: "project-1",
  name: "Project 1",
  description: "Project used by the calendar tests",
  users: [userMock1],
  image: "",
  createdAt: utcDay(2026, 11, 1),
  categories,
});

/**
 * A project whose issues are due inside May 2027, on the last day of the
 * leading week of the grid, and on no day at all.
 */
const buildMayProject = (): Project =>
  buildProject([
    buildCategory("TODO", [
      buildIssue(SHIP_BETA, utcDay(2027, 5, 4)),
      buildIssue(RETIRE_LEGACY, utcDay(2027, 5, 20)),
      buildIssue(TIDY_BACKLOG),
    ]),
    buildCategory("IN_PROGRESS", [buildIssue(SWAP_QUEUE, utcDay(2027, 4, 30))]),
    buildCategory("DONE", []),
  ]);

const buildProjectWith = (issue: Issue): Project =>
  buildProject([buildCategory("TODO", [issue])]);

/** The address the stub router is on, so a test can read the month out of it. */
const Address = (): JSX.Element => {
  const location = useLocation();

  return (
    <span aria-label="address">{`${location.pathname}${location.search}`}</span>
  );
};

interface CalendarRender {
  project: Project;
  entries: string[];
  /** The issue the panel route answers with, when the test drives the panel. */
  panelIssue?: Issue;
}

const renderCalendar = ({ project, entries, panelIssue }: CalendarRender) => {
  const Stub = createRoutesStub([
    {
      path: CALENDAR_PATH,
      Component: () => (
        <>
          <CalendarView project={project} />
          <Address />
        </>
      ),
      children: panelIssue
        ? [
            {
              path: "issue/:issueId",
              Component: CalendarIssueRoute,
              loader: () => ({ issue: panelIssue, projectId: "project-1" }),
            },
          ]
        : [],
    },
  ]);

  return render(
    <UserContextProvider user={userMock1}>
      <Stub initialEntries={entries} />
    </UserContextProvider>
  );
};

const address = (container: HTMLElement): string =>
  container.querySelector('[aria-label="address"]')?.textContent ?? "";

const heading = (): HTMLElement => screen.getByRole("heading", { level: 2 });

const todayButton = (): HTMLElement =>
  screen.getByRole("button", { name: "Show the current month" });

/** The day cell an element sits in: an issue's chip, or its day number. */
const dayCellOf = (element: Element): HTMLElement => {
  const cell = element.closest("div");

  if (!cell) throw new Error("no day cell around the element");

  return cell as HTMLElement;
};

/** The day an issue's chip is sitting on, as the date its cell prints. */
const dayOfChip = (name: string): string =>
  dayCellOf(screen.getByText(name))
    .querySelector("time")
    ?.getAttribute("datetime") ?? "";

/** The day number of a given date's cell. */
const dayNumber = (container: HTMLElement, date: string): HTMLElement => {
  const time = container.querySelector(`time[datetime="${date}"]`);

  if (!time) throw new Error(`no day cell for ${date}`);

  return time as HTMLElement;
};

/** Every day of the grid, in the order it renders. */
const gridDates = (container: HTMLElement): string[] =>
  Array.from(container.querySelectorAll("time")).map(
    (time) => time.getAttribute("datetime") ?? ""
  );

describe("CalendarView month grid", () => {
  it("lays each issue on the day it is due and counts only the month's own", () => {
    renderCalendar({
      project: buildMayProject(),
      entries: [calendarUrl(MONTH)],
    });

    expect(dayOfChip(SHIP_BETA)).toBe("2027-05-04");
    expect(dayOfChip(RETIRE_LEGACY)).toBe("2027-05-20");
    // The last day of the leading week is in the grid but not in the month.
    expect(dayOfChip(SWAP_QUEUE)).toBe("2027-04-30");
    expect(
      dayCellOf(screen.getByText(SHIP_BETA)).querySelector("time")
    ).toHaveTextContent("4");

    expect(screen.queryByText(TIDY_BACKLOG)).toBeNull();
    expect(screen.getByText("2 due this month")).toBeInTheDocument();
    expect(
      screen.getByText(
        "1 issue is without a due date, so it is not on the calendar."
      )
    ).toBeInTheDocument();

    cleanup();

    renderCalendar({
      project: buildProject([
        buildCategory("TODO", [
          buildIssue(SHIP_BETA, utcDay(2027, 5, 4)),
          buildIssue(TIDY_BACKLOG),
          buildIssue(REVIEW_RETRO),
        ]),
      ]),
      entries: [calendarUrl(MONTH)],
    });

    expect(
      screen.getByText(
        "2 issues are without a due date, so they are not on the calendar."
      )
    ).toBeInTheDocument();
  });

  it("covers the month with whole Sunday-first weeks", () => {
    const { container } = renderCalendar({
      project: buildMayProject(),
      entries: [calendarUrl(MONTH)],
    });
    const days = gridDates(container);

    expect(days).toHaveLength(42);
    expect(days[0]).toBe("2027-04-25");
    expect(days[6]).toBe("2027-05-01");
    expect(days[days.length - 1]).toBe("2027-06-05");
    // The grid is headed by the seven weekdays, Sunday first, in that order.
    const weekHeadings = Array.from(
      (screen.getByText("Sun").parentElement as HTMLElement).children
    )
      .slice(0, 7)
      .map((heading) => heading.textContent);
    expect(weekHeadings).toEqual([
      "Sun",
      "Mon",
      "Tue",
      "Wed",
      "Thu",
      "Fri",
      "Sat",
    ]);

    // A day outside the month is shaded, one inside it is not.
    expect(dayCellOf(screen.getByText(SWAP_QUEUE)).className).toContain(
      "bg-elevation-surface-sunken"
    );
    expect(dayCellOf(screen.getByText(SHIP_BETA)).className).toContain(
      "bg-elevation-surface"
    );
    expect(dayCellOf(screen.getByText(SHIP_BETA)).className).not.toContain(
      "sunken"
    );

    expect(heading()).toHaveTextContent("May 2027");
  });

  it("paints a chip whose due day has passed in the danger colour and the rest in the neutral one", () => {
    const overdueDay = startOfToday() - DAY;
    const upcomingDay = startOfToday() + DAY;

    renderCalendar({
      project: buildProjectWith(buildIssue(PAST_AUDIT, overdueDay)),
      entries: [calendarUrl(toMonthKey(overdueDay))],
    });

    expect(screen.getByText(PAST_AUDIT).className).toContain(
      "bg-background-danger"
    );
    expect(screen.getByText(PAST_AUDIT).className).toContain(
      "text-font-danger"
    );

    cleanup();

    renderCalendar({
      project: buildProjectWith(buildIssue(NEXT_RELEASE, upcomingDay)),
      entries: [calendarUrl(toMonthKey(upcomingDay))],
    });

    expect(screen.getByText(NEXT_RELEASE).className).toContain(
      "bg-background-neutral"
    );
    expect(screen.getByText(NEXT_RELEASE).className).not.toContain(
      "bg-background-danger"
    );
  });
});

describe("CalendarView month header", () => {
  it("moves a month at a time and back to today, carrying the month in the address", () => {
    const { container } = renderCalendar({
      project: buildMayProject(),
      entries: [calendarUrl(MONTH)],
    });

    expect(heading()).toHaveTextContent("May 2027");
    expect(address(container)).toBe(calendarUrl(MONTH));
    expect(todayButton()).toBeEnabled();

    fireEvent.click(
      screen.getByRole("button", { name: "Show the next month" })
    );

    expect(heading()).toHaveTextContent("June 2027");
    expect(address(container)).toBe(`${CALENDAR_PATH}?month=2027-06`);

    fireEvent.click(
      screen.getByRole("button", { name: "Show the previous month" })
    );

    expect(heading()).toHaveTextContent("May 2027");
    expect(address(container)).toBe(`${CALENDAR_PATH}?month=2027-05`);

    fireEvent.click(
      screen.getByRole("button", { name: "Show the previous month" })
    );

    expect(heading()).toHaveTextContent("April 2027");

    fireEvent.click(todayButton());

    // Back on the month the reader is in, whose own day is marked and no other.
    expect(heading()).toHaveTextContent(formatMonth(currentMonth()));
    expect(address(container)).toBe(`${CALENDAR_PATH}?month=${currentMonth()}`);
    expect(todayButton()).toBeDisabled();

    const todayDate = toDueDateInputValue(startOfToday());
    expect(dayNumber(container, todayDate).className).toContain(
      "bg-background-brand-bold"
    );
    const otherDay = gridDates(container).find((date) => date !== todayDate);
    expect(dayNumber(container, otherDay as string).className).not.toContain(
      "bg-background-brand-bold"
    );
  });

  it("falls back to the current month when the address does not name one, and says when a month holds nothing", () => {
    renderCalendar({
      project: buildMayProject(),
      entries: [`${CALENDAR_PATH}?month=2027-13`],
    });

    expect(heading()).toHaveTextContent(formatMonth(currentMonth()));
    expect(todayButton()).toBeDisabled();

    cleanup();

    renderCalendar({
      project: buildMayProject(),
      entries: [`${CALENDAR_PATH}?month=2027-1`],
    });

    expect(heading()).toHaveTextContent(formatMonth(currentMonth()));

    cleanup();

    renderCalendar({
      project: buildMayProject(),
      entries: [calendarUrl(EMPTY_MONTH)],
    });

    expect(heading()).toHaveTextContent("July 2027");
    expect(screen.getByText("No issues due this month")).toBeInTheDocument();
  });
});

describe("CalendarView issue panel", () => {
  it("opens an issue's panel over the calendar and closes back onto the month it was opened from", async () => {
    const panelIssue = buildIssue(SHIP_BETA, utcDay(2027, 5, 4));
    const { container } = renderCalendar({
      project: buildMayProject(),
      entries: [calendarUrl(MONTH)],
      panelIssue,
    });

    const chip = screen.getByText(SHIP_BETA);

    expect(chip.getAttribute("href")).toContain(`month=${MONTH}`);

    fireEvent.click(chip);

    expect(
      await screen.findByLabelText("Close issue panel")
    ).toBeInTheDocument();
    expect(address(container)).toBe(
      `${CALENDAR_PATH}/issue/${panelIssue.id}?month=${MONTH}`
    );
    expect(heading()).toHaveTextContent("May 2027");

    // The panel waits to be closed: it must not navigate away on its own.
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(screen.getByLabelText("Close issue panel")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() =>
      expect(screen.queryByLabelText("Close issue panel")).toBeNull()
    );
    expect(address(container)).toBe(calendarUrl(MONTH));
    expect(heading()).toHaveTextContent("May 2027");
  });

  it("keeps the month when the panel is closed with its own close button", async () => {
    const panelIssue = buildIssue(SHIP_BETA, utcDay(2027, 5, 4));
    const { container } = renderCalendar({
      project: buildMayProject(),
      entries: [calendarUrl(MONTH)],
      panelIssue,
    });

    fireEvent.click(screen.getByText(SHIP_BETA));

    const close = await screen.findByLabelText("Close issue panel");

    expect(close.getAttribute("href")).toBe(calendarUrl(MONTH));

    fireEvent.click(close);

    await waitFor(() =>
      expect(screen.queryByLabelText("Close issue panel")).toBeNull()
    );
    expect(address(container)).toBe(calendarUrl(MONTH));
    expect(heading()).toHaveTextContent("May 2027");
  });
});
