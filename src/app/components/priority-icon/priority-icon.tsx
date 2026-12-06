import cx from "classix";
import { HiFlag } from "react-icons/hi";
import { PriorityId } from "@domain/priority/priority";

/**
 * The colour every priority uses: the flag icon and the solid fill a bar takes
 * on the analytics page.
 */
export const priorityColorClasses: Record<PriorityId, PriorityColorClasses> = {
  low: {
    icon: "text-icon-accent-green",
    solid: "bg-background-success-bold",
  },
  medium: {
    icon: "text-icon-accent-yellow",
    solid: "bg-background-warning-bold",
  },
  high: {
    icon: "text-icon-accent-red",
    solid: "bg-background-danger-bold",
  },
};

export const PriorityIcon = ({
  priority,
  size = 18,
}: PriorityIconProps): JSX.Element => (
  <span className={cx("flex", priorityColorClasses[priority].icon)}>
    <HiFlag size={size} />
  </span>
);

interface PriorityColorClasses {
  icon: string;
  solid: string;
}

interface PriorityIconProps {
  priority: PriorityId;
  size?: number;
}
