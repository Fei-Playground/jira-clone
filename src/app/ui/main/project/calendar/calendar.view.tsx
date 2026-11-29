import { Link, Outlet, useSearchParams } from "react-router";
import cx from "classix";
import { HiOutlineChevronLeft, HiOutlineChevronRight } from "react-icons/hi";
import { Project } from "@domain/project";
import { Issue, isOverdue, startOfToday } from "@domain/issue";
import { Button } from "@app/components/button";
import { ProjectContextProvider } from "@app/ui/main/project/project.store";
import { toDueDateInputValue } from "@utils/due-date";
import {
  MonthKey,
  addMonths,
  currentMonth,
  dayOfMonth,
  formatMonth,
  isInMonth,
  isMonthKey,
  monthGrid,
  weekdayLabels,
} from "@utils/calendar";

/** The month the calendar is showing, kept in the URL so the view is linkable. */
export const MONTH_PARAM = "month";

export const CalendarView = ({ project }: Props): JSX.Element => {
  const [searchParams, setSearchParams] = useSearchParams();
  const monthParam = searchParams.get(MONTH_PARAM);
  const month: MonthKey = isMonthKey(monthParam) ? monthParam : currentMonth();
  const today = startOfToday();
  const issues = project.categories.flatMap((category) => category.issues);
  const issuesByDay = groupIssuesByDay(issues);
  const grid = monthGrid(month);
  const undatedCount = issues.filter(
    (issue) => issue.dueDate === undefined
  ).length;
  const monthIssueCount = grid
    .filter((day) => isInMonth(day, month))
    .reduce((total, day) => total + (issuesByDay.get(day)?.length ?? 0), 0);

  const showMonth = (next: MonthKey): void => {
    setSearchParams({ [MONTH_PARAM]: next });
  };

  return (
    <ProjectContextProvider project={project}>
      <div className="flex h-full flex-col">
        <section className="mb-4 flex items-center gap-2">
          <Button
            type="button"
            color="neutral"
            variant="subtlest"
            className="p-1.5"
            aria-label="Show the previous month"
            onClick={() => showMonth(addMonths(month, -1))}
          >
            <HiOutlineChevronLeft size={18} />
          </Button>
          <h2
            aria-live="polite"
            className="min-w-[170px] text-center font-primary-bold text-lg text-font"
          >
            {formatMonth(month)}
          </h2>
          <Button
            type="button"
            color="neutral"
            variant="subtlest"
            className="p-1.5"
            aria-label="Show the next month"
            onClick={() => showMonth(addMonths(month, 1))}
          >
            <HiOutlineChevronRight size={18} />
          </Button>
          <Button
            type="button"
            color="neutral"
            variant="subtlest"
            className="ml-1 px-3 py-1.5 text-xs"
            aria-label="Show the current month"
            disabled={month === currentMonth()}
            onClick={() => showMonth(currentMonth())}
          >
            Today
          </Button>
          <span className="ml-auto font-primary-light text-2xs text-font-subtlest">
            {monthIssueCount === 0
              ? "No issues due this month"
              : `${monthIssueCount} due this month`}
          </span>
        </section>
        <div className="flex-grow overflow-y-auto">
          <div className="grid grid-cols-7 gap-px overflow-hidden rounded-md bg-border">
            {weekdayLabels().map((label) => (
              <span
                key={label}
                className="bg-elevation-surface-sunken px-2 py-1.5 text-center font-primary-light text-2xs uppercase text-font-subtlest"
              >
                {label}
              </span>
            ))}
            {grid.map((day) => (
              <DayCell
                key={day}
                day={day}
                month={month}
                isToday={day === today}
                issues={issuesByDay.get(day) ?? []}
              />
            ))}
          </div>
          {undatedCount > 0 && (
            <p className="mt-3 font-primary-light text-2xs text-font-subtlest">
              {undatedCount} {undatedCount === 1 ? "issue is" : "issues are"}{" "}
              without a due date, so {undatedCount === 1 ? "it is" : "they are"}{" "}
              not on the calendar.
            </p>
          )}
        </div>
        {/* The issue panel opens over the calendar. */}
        <Outlet />
      </div>
    </ProjectContextProvider>
  );
};

interface Props {
  project: Project;
}

/** The issues of each day, keyed by that day's midnight-UTC timestamp. */
const groupIssuesByDay = (issues: Issue[]): Map<number, Issue[]> => {
  const byDay = new Map<number, Issue[]>();

  // Alphabetical within a day, so a cell reads the same however the project
  // arrived from the loader.
  [...issues]
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((issue) => {
      if (issue.dueDate === undefined) return;

      byDay.set(issue.dueDate, [...(byDay.get(issue.dueDate) ?? []), issue]);
    });

  return byDay;
};

const DayCell = ({
  day,
  month,
  isToday,
  issues,
}: DayCellProps): JSX.Element => {
  const inMonth = isInMonth(day, month);

  return (
    <div
      className={cx(
        "flex min-h-[96px] flex-col gap-1 p-1.5",
        inMonth ? "bg-elevation-surface" : "bg-elevation-surface-sunken"
      )}
    >
      <span className="flex justify-end">
        <time
          dateTime={toDueDateInputValue(day)}
          className={cx(
            "flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-2xs",
            isToday
              ? "bg-background-brand-bold text-font-inverse"
              : "text-font-subtlest"
          )}
        >
          {dayOfMonth(day)}
        </time>
      </span>
      {issues.length > 0 && (
        <ul className="flex flex-col gap-1">
          {issues.map((issue) => (
            <li key={issue.id}>
              <IssueChip issue={issue} month={month} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

interface DayCellProps {
  day: number;
  month: MonthKey;
  isToday: boolean;
  issues: Issue[];
}

/** One issue on its due date. The month travels with the link so the panel
 * closes back onto the month the reader was looking at. */
const IssueChip = ({ issue, month }: IssueChipProps): JSX.Element => (
  <Link
    to={`issue/${issue.id}?${MONTH_PARAM}=${month}`}
    title={issue.name}
    className={cx(
      "block truncate rounded px-1.5 py-1 text-2xs duration-200 ease-in-out",
      isOverdue(issue.dueDate)
        ? "bg-background-danger text-font-danger hover:bg-background-danger-hovered active:bg-background-danger-pressed"
        : "bg-background-neutral text-font hover:bg-background-neutral-hovered active:bg-background-neutral-pressed"
    )}
  >
    {issue.name}
  </Link>
);

interface IssueChipProps {
  issue: Issue;
  month: MonthKey;
}
