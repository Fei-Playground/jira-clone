import { useState } from "react";
import cx from "classix";
import { formatDueDateInput } from "@domain/issue";

export const DueDate = ({ initDueDate, readOnly }: Props): JSX.Element => {
  const [dueDate, setDueDate] = useState<string>(
    formatDueDateInput(initDueDate)
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setDueDate(e.currentTarget.value);
  };

  return (
    <input
      type="date"
      name="dueDate"
      aria-label="Issue due date"
      value={dueDate}
      readOnly={readOnly}
      onChange={handleChange}
      className={cx(
        "w-fit rounded bg-background-neutral px-2 py-1.5",
        "font-primary-bold text-sm text-font",
        "duration-200 ease-in-out hover:bg-background-neutral-hovered focus-visible:bg-background-neutral-pressed",
        readOnly && "cursor-not-allowed opacity-60 hover:bg-background-neutral"
      )}
    />
  );
};

interface Props {
  initDueDate?: number;
  readOnly?: boolean;
}
