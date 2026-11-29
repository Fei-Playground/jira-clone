import cx from "classix";
import { BsCalendar3 } from "react-icons/bs";
import { useToday } from "@app/hooks/useToday";
import { DueStatus, formatDueDate, getDueStatus } from "@utils/due-date";

/**
 * Calendar date (`YYYY-MM-DD`): red once it has passed, "Due today" in amber on the day.
 * Overdue and today sit on the subtle danger / warning background, the pair every theme
 * defines for those colours, so the text keeps its contrast on any card background.
 */
export const DueDate = ({ dueDate, className }: DueDateProps): JSX.Element => {
  const status = getDueStatus(dueDate, useToday());
  const formatted = formatDueDate(dueDate);

  return (
    <time
      dateTime={dueDate}
      title={getTitle(status, formatted)}
      className={cx(
        "flex items-center gap-1 text-2xs",
        statusStyles[status],
        className
      )}
    >
      <BsCalendar3 size={11} aria-hidden="true" />
      {status === "overdue" && <span className="sr-only">Overdue: </span>}
      {status === "today" ? "Due today" : formatted}
    </time>
  );
};

interface DueDateProps {
  dueDate: string;
  className?: string;
}

const statusStyles: Record<DueStatus, string> = {
  overdue: "rounded bg-background-danger px-1 py-0.5 text-font-danger",
  today: "rounded bg-background-warning px-1 py-0.5 text-font-warning",
  upcoming: "text-font-subtlest",
};

const getTitle = (status: DueStatus, formatted: string): string => {
  if (status === "overdue") return `Overdue: was due ${formatted}`;
  if (status === "today") return `Due today, ${formatted}`;
  return `Due ${formatted}`;
};
