import cx from "classix";
import { BsCalendar3 } from "react-icons/bs";
import { useProjectStore } from "@app/ui/main/project";

export const OverdueToggle = (): JSX.Element => {
  const { showOverdueOnly, setShowOverdueOnly } = useProjectStore();

  const handleClick = (): void => {
    setShowOverdueOnly((prev) => !prev);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={showOverdueOnly}
      aria-label="Show only overdue issues"
      className={cx(
        "flex cursor-pointer items-center justify-center gap-2 rounded border-none px-3 py-1.5 text-xs",
        showOverdueOnly
          ? "bg-background-brand-subtlest text-font-brand hover:bg-background-brand-subtlest-hovered active:bg-background-brand-subtlest-pressed"
          : "bg-background-neutral text-font-subtle hover:bg-background-neutral-hovered active:bg-background-neutral-pressed"
      )}
    >
      <BsCalendar3 size={14} aria-hidden="true" />
      Overdue only
    </button>
  );
};
