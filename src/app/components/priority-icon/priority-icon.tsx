import cx from "classix";
import { HiFlag } from "react-icons/hi";
import { PriorityId, getPriorityLabel } from "@domain/priority";

export const PriorityIcon = ({
  priority,
  size = 18,
}: PriorityIconProps): JSX.Element => (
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
    <HiFlag size={size} aria-hidden="true" />
  </span>
);

interface PriorityIconProps {
  priority: PriorityId;
  size?: number;
}
