import { useRef, useState } from "react";
import { Button } from "@app/components/button";

export const SelectDueDate = ({ initDueDate }: Props): JSX.Element => {
  const [dueDate, setDueDate] = useState(initDueDate);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDueDate(e.target.value);
  };

  const handleClear = () => {
    setDueDate("");
    // The Clear button disappears with the date: keep keyboard focus in the picker
    // instead of dropping it to the page
    inputRef.current?.focus();
  };

  return (
    <div className="flex items-center gap-2">
      <input
        ref={inputRef}
        type="date"
        name="dueDate"
        aria-label="Due date"
        value={dueDate}
        onChange={handleChange}
        className="h-[36px] rounded bg-background-neutral px-2 text-sm text-font outline-2 hover:bg-background-neutral-hovered dark:[color-scheme:dark]"
      />
      {dueDate && (
        <Button
          type="button"
          variant="text"
          color="neutral"
          aria-label="Clear due date"
          onClick={handleClear}
        >
          Clear
        </Button>
      )}
    </div>
  );
};

interface Props {
  /** `YYYY-MM-DD`, or an empty string for no due date. */
  initDueDate: string;
}
