import cx from "classix";
import { HiFlag } from "react-icons/hi";
import { PriorityId } from "@domain/priority";

const priorityLabels: Record<PriorityId, string> = {
  low: "Low priority",
  medium: "Medium priority",
  high: "High priority",
};

const DEFAULT_PRIORITY_LABEL = "Unknown priority";

const getPriorityLabel = (priority: PriorityId): string =>
  priorityLabels[priority] ?? DEFAULT_PRIORITY_LABEL;

export const PriorityIcon = ({
  priority,
  size = 18,
}: PriorityIconProps): JSX.Element => (
  // The flag glyph is decorative (react-icons hides it from assistive tech), so
  // the wrapper is what carries the priority's accessible name.
  <span
    role="img"
    aria-label={getPriorityLabel(priority)}
    className={cx(
      "flex",
      priority === "low" && "text-icon-accent-green",
      priority === "medium" && "text-icon-accent-yellow",
      priority === "high" && "text-icon-accent-red"
    )}
  >
    <HiFlag size={size} />
  </span>
);

interface PriorityIconProps {
  priority: PriorityId;
  size?: number;
}
