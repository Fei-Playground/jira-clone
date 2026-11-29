import { BsCalendarWeek } from "react-icons/bs";
import { useProjectStore } from "@app/ui/main/project";
import { FilterToggle } from "./filter-toggle";

export const DueThisWeekToggle = (): JSX.Element => {
  const { showDueThisWeek, setShowDueThisWeek } = useProjectStore();

  const handleToggle = (): void => {
    setShowDueThisWeek((prev) => !prev);
  };

  return (
    <FilterToggle
      label="Due this week"
      ariaLabel="Show only issues due this week"
      icon={<BsCalendarWeek size={14} aria-hidden="true" />}
      pressed={showDueThisWeek}
      onToggle={handleToggle}
    />
  );
};
