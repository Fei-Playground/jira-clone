import cx from "classix";

export const FilterToggle = ({
  label,
  ariaLabel,
  icon,
  pressed,
  onToggle,
}: FilterToggleProps): JSX.Element => (
  <button
    type="button"
    onClick={onToggle}
    aria-pressed={pressed}
    aria-label={ariaLabel}
    className={cx(
      "flex cursor-pointer items-center justify-center gap-2 rounded border-none px-3 py-1.5 text-xs",
      pressed
        ? "bg-background-brand-subtlest text-font-brand hover:bg-background-brand-subtlest-hovered active:bg-background-brand-subtlest-pressed"
        : "bg-background-neutral text-font-subtle hover:bg-background-neutral-hovered active:bg-background-neutral-pressed"
    )}
  >
    {icon}
    {label}
  </button>
);

interface FilterToggleProps {
  label: string;
  ariaLabel: string;
  icon: JSX.Element;
  pressed: boolean;
  onToggle: () => void;
}
