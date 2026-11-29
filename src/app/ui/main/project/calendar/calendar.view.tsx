import { useMemo, useState } from "react";
import { Link, Outlet } from "react-router";
import cx from "classix";
import { RiArrowDropLeftLine, RiArrowDropRightLine } from "react-icons/ri";
import { Project } from "@domain/project";
import { Issue } from "@domain/issue";
import { Button } from "@app/components/button";
import { useToday } from "@app/hooks/useToday";
import {
  WEEKDAY_LABELS,
  formatMonth,
  getMonthOf,
  getMonthWeeks,
  shiftMonth,
} from "@utils/calendar";
import { formatDueDate, isOverdue } from "@utils/due-date";
import { ProjectContextProvider } from "../project.store";

export const CalendarView = ({ project }: Props): JSX.Element => {
  const issues = useMemo(
    () => project.categories.flatMap((category) => category.issues),
    [project.categories]
  );
  const today = useToday();
  // Kept in state, not in the URL: the issue panel is a child route over this
  // page, so the month survives opening and closing an issue.
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const issuesByDate = useMemo(() => groupByDueDate(issues), [issues]);
  const month = selectedMonth ?? (today ? getMonthOf(today) : null);

  const handleMonthChange = (delta: number): void => {
    if (month) setSelectedMonth(shiftMonth(month, delta));
  };

  if (month === null || today === null) {
    return (
      <p className="font-primary-light text-sm text-font-subtlest">
        Loading calendar...
      </p>
    );
  }

  // The issue panel opened over the calendar reads the project from this store
  return (
    <ProjectContextProvider project={project}>
      <div className="box-border flex h-full flex-col">
        <div className="mb-4 flex items-center gap-3">
          <Button
            type="button"
            variant="subtlest"
            color="neutral"
            aria-label="Previous month"
            onClick={() => handleMonthChange(-1)}
          >
            <RiArrowDropLeftLine size={24} />
          </Button>
          <h2
            className="w-[200px] text-center font-primary-bold text-lg text-font"
            aria-live="polite"
          >
            {formatMonth(month)}
          </h2>
          <Button
            type="button"
            variant="subtlest"
            color="neutral"
            aria-label="Next month"
            onClick={() => handleMonthChange(1)}
          >
            <RiArrowDropRightLine size={24} />
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto pb-4">
          <div className="grid max-w-[1100px] grid-cols-[repeat(7,minmax(120px,1fr))] gap-1">
            {WEEKDAY_LABELS.map((label) => (
              <p
                key={label}
                className="px-2 pb-1 font-primary-light text-xs uppercase text-font-subtlest"
              >
                {label}
              </p>
            ))}
            {getMonthWeeks(month)
              .flat()
              .map((date, index) =>
                date === null ? (
                  <div key={`empty-${index}`} aria-hidden="true" />
                ) : (
                  <DayCell
                    key={date}
                    date={date}
                    today={today}
                    issues={issuesByDate.get(date) ?? []}
                  />
                )
              )}
          </div>
        </div>
        <Outlet />
      </div>
    </ProjectContextProvider>
  );
};

interface Props {
  /** Issues of every category are placed by due date; those without one are left out. */
  project: Project;
}

const groupByDueDate = (issues: Issue[]): Map<string, Issue[]> => {
  const byDate = new Map<string, Issue[]>();
  issues.forEach((issue) => {
    if (!issue.dueDate) return;
    byDate.set(issue.dueDate, [...(byDate.get(issue.dueDate) ?? []), issue]);
  });
  return byDate;
};

const DayCell = ({ date, today, issues }: DayCellProps): JSX.Element => {
  const isToday = date === today;
  const overdue = isOverdue(date, today);

  return (
    <section
      aria-label={formatDueDate(date)}
      className={cx(
        "min-h-[104px] rounded-md bg-elevation-surface-sunken p-2 outline outline-2",
        isToday ? "outline-border-brand" : "outline-transparent"
      )}
    >
      <time
        dateTime={date}
        className={cx(
          "mb-1 flex h-6 w-6 items-center justify-center rounded-full font-primary-light text-xs",
          isToday
            ? "bg-background-brand-bold text-font-inverse"
            : "text-font-subtlest"
        )}
      >
        {Number(date.slice(8))}
      </time>
      <ul className="space-y-1">
        {issues.map((issue) => (
          <li key={issue.id}>
            <Link
              to={`issue/${issue.id}`}
              title={issue.name}
              className={cx(
                "block truncate rounded bg-elevation-surface-raised px-2 py-1 text-xs shadow-xs duration-200 ease-in-out hover:bg-elevation-surface-raised-hovered active:bg-elevation-surface-raised-pressed",
                overdue ? "text-font-danger" : "text-font"
              )}
            >
              {issue.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

interface DayCellProps {
  date: string;
  today: string;
  issues: Issue[];
}
