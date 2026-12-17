import { FaCheckSquare } from "react-icons/fa";
import cx from "classix";

const issueTypeLabel = "Task";

const getIssueTypeAccessibleName = (): string =>
  `Issue type: ${issueTypeLabel}`;

export const TaskIcon = ({
  size = 24,
  className = "",
}: IconProps): JSX.Element => (
  <span
    role="img"
    aria-label={getIssueTypeAccessibleName()}
    className="relative flex items-center before:absolute before:inset-1/2 before:h-3/4 before:w-3/4 before:-translate-x-1/2 before:-translate-y-1/2 before:bg-white"
  >
    <FaCheckSquare
      fill="#4BADE8"
      className={cx("relative", className)}
      size={size}
      aria-hidden="true"
    />
  </span>
);

interface IconProps {
  size?: number;
  className?: string;
}
