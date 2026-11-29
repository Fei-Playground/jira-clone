import { BsCalendarX } from "react-icons/bs";
import { Button } from "@app/components/button";
import { useProjectStore } from "@app/ui/main/project";

export const ToggleOverdue = (): JSX.Element => {
  const { showOverdueOnly, setShowOverdueOnly } = useProjectStore();

  const toggle = (): void => {
    setShowOverdueOnly((prev) => !prev);
  };

  return (
    <Button
      type="button"
      color={showOverdueOnly ? "primary" : "neutral"}
      variant="subtlest"
      className="px-3 py-1.5 text-xs"
      aria-label="Show only overdue issues"
      aria-pressed={showOverdueOnly}
      title="Show only overdue issues"
      onClick={toggle}
    >
      <BsCalendarX size={14} />
      Overdue
    </Button>
  );
};
