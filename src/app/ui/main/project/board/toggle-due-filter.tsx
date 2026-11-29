import { BsCalendarWeek, BsCalendarX } from "react-icons/bs";
import { Button } from "@app/components/button";
import { DueFilterOption, useProjectStore } from "@app/ui/main/project";

export const ToggleDueFilters = (): JSX.Element => (
  <div className="ml-4 flex items-center gap-2">
    <DueFilterToggle
      filter="overdue"
      label="Overdue"
      ariaLabel="Show only overdue issues"
      icon={<BsCalendarX size={14} />}
    />
    <DueFilterToggle
      filter="week"
      label="Due this week"
      ariaLabel="Show only issues due this week"
      icon={<BsCalendarWeek size={14} />}
    />
  </div>
);

const DueFilterToggle = ({
  filter,
  label,
  ariaLabel,
  icon,
}: DueFilterToggleProps): JSX.Element => {
  const { dueFilter, setDueFilter } = useProjectStore();
  const isActive = dueFilter === filter;

  // Both filters answer the same question, so switching one on switches the
  // other off rather than leaving the board with nothing to show.
  const toggle = (): void => {
    setDueFilter(isActive ? null : filter);
  };

  return (
    <Button
      type="button"
      color={isActive ? "primary" : "neutral"}
      variant="subtlest"
      className="px-3 py-1.5 text-xs"
      aria-label={ariaLabel}
      aria-pressed={isActive}
      title={ariaLabel}
      onClick={toggle}
    >
      {icon}
      {label}
    </Button>
  );
};

interface DueFilterToggleProps {
  filter: DueFilterOption;
  label: string;
  ariaLabel: string;
  icon: JSX.Element;
}
