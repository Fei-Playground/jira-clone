import cx from "classix";
import { HiFlag } from "react-icons/hi";
import { PriorityId } from "@domain/priority";

const priorityLabels: Record<PriorityId, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const getPriorityAccessibleName = (priority: PriorityId | string): string => {
  const label = priorityLabels[priority as PriorityId];
  return label ? `Priority: ${label}` : "Priority: None";
};

export const PriorityIcon = ({
  priority,
  size = 18,
}: PriorityIconProps): JSX.Element => (
  <span
    role="img"
    aria-label={getPriorityAccessibleName(priority)}
    className={cx(
      "flex",
      priority === "low" && "text-icon-accent-green",
      priority === "medium" && "text-icon-accent-yellow",
      priority === "high" && "text-icon-accent-red"
    )}
  >
    <HiFlag size={size} aria-hidden="true" />
  </span>
);

interface PriorityIconProps {
  priority: PriorityId | string;
  size?: number;
}
