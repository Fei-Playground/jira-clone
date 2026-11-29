import { BsCalendar3 } from "react-icons/bs";
import { useProjectStore } from "@app/ui/main/project";
import { FilterToggle } from "./filter-toggle";

export const OverdueToggle = (): JSX.Element => {
  const { showOverdueOnly, setShowOverdueOnly } = useProjectStore();

  const handleToggle = (): void => {
    setShowOverdueOnly((prev) => !prev);
  };

  return (
    <FilterToggle
      label="Overdue only"
      ariaLabel="Show only overdue issues"
      icon={<BsCalendar3 size={14} aria-hidden="true" />}
      pressed={showOverdueOnly}
      onToggle={handleToggle}
    />
  );
};
