import { useRef, useState } from "react";
import { IoCloseOutline } from "react-icons/io5";
import { toDueDateInputValue } from "@utils/due-date";

export const DueDate = ({ initDueDate }: Props): JSX.Element => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dueDate, setDueDate] = useState<string>(() =>
    initDueDate ? toDueDateInputValue(initDueDate) : ""
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setDueDate(e.currentTarget.value);
  };

  const clearDueDate = (): void => {
    setDueDate("");
    // The clear button goes away with the date, which would drop focus to the
    // document; hand it back to the field the reader is working in.
    inputRef.current?.focus();
  };

  return (
    <div className="flex items-center gap-1">
      <input
        ref={inputRef}
        type="date"
        name="dueDate"
        value={dueDate}
        onChange={handleChange}
        aria-label="Due date"
        className="h-[40px] cursor-pointer rounded border-none bg-background-neutral px-2 py-1.5 font-primary-bold text-sm text-font hover:bg-background-neutral-hovered active:bg-background-neutral-pressed"
      />
      {dueDate && (
        <button
          type="button"
          onClick={clearDueDate}
          aria-label="Clear due date"
          title="Clear due date"
          className="flex cursor-pointer rounded border-none p-1 text-icon flex-center hover:bg-background-neutral"
        >
          <IoCloseOutline size={22} />
        </button>
      )}
    </div>
  );
};

interface Props {
  initDueDate?: number;
}
