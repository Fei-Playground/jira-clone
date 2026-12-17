import { useState } from "react";
import cx from "classix";
import { twMerge } from "tailwind-merge";

export const Tooltip = ({
  title,
  show = true,
  placement = "bottom",
  className = "",
  children,
}: TooltipProps): JSX.Element => {
  const [isVisible, setIsVisible] = useState<boolean>(false);

  const showTooltip = () => setIsVisible(true);
  const hideTooltip = () => setIsVisible(false);

  if (!show) return children;

  return (
    // Don't know why h-fit (and other h-*) doesn't work here
    <div className="relative w-fit" style={{ height: "fit-content" }}>
      <div onMouseEnter={showTooltip} onMouseLeave={hideTooltip}>
        {children}
      </div>
      <div
        className={cx(
          "pointer-events-none absolute z-50 transform justify-center break-words",
          placements[placement],
          isVisible ? "flex" : "hidden"
        )}
      >
        <div
          className={twMerge(
            "w-fit whitespace-nowrap rounded bg-font px-1.5 py-0.5 text-2xs text-font-inverse",
            className
          )}
        >
          {title}
        </div>
      </div>
    </div>
  );
};

// The bubble hangs under the trigger, or beside it when the trigger sits
// against the edge of the window (a collapsed sidebar)
const placements: Record<Placement, string> = {
  bottom: "left-1/2 top-full mt-1.5 -translate-x-1/2",
  right: "left-full top-1/2 ml-2 -translate-y-1/2",
};

type Placement = "bottom" | "right";

interface TooltipProps {
  title: string;
  show?: boolean;
  placement?: Placement;
  className?: string;
  children: JSX.Element;
}
