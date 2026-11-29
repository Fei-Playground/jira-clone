import cx from "classix";
import { BsCalendar3 } from "react-icons/bs";
import { useToday } from "@app/hooks/useToday";
import { formatDueDate, isOverdue } from "@utils/due-date";

/** Calendar date (`YYYY-MM-DD`) shown in red once it has passed. */
export const DueDate = ({ dueDate, className }: DueDateProps): JSX.Element => {
  const today = useToday();
  const overdue = today !== null && isOverdue(dueDate, today);
  const formatted = formatDueDate(dueDate);

  return (
    <time
      dateTime={dueDate}
      title={overdue ? `Overdue: was due ${formatted}` : `Due ${formatted}`}
      className={cx(
        "flex items-center gap-1 text-2xs",
        overdue ? "text-font-danger" : "text-font-subtlest",
        className
      )}
    >
      <BsCalendar3 size={11} aria-hidden="true" />
      {formatted}
    </time>
  );
};

interface DueDateProps {
  dueDate: string;
  className?: string;
}
