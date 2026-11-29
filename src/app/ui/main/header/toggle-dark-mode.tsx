import { MdLightMode, MdDarkMode } from "react-icons/md";
import { Theme, Preference, useTheme } from "@app/store/theme.store";
import { Tooltip } from "@app/components/tooltip";

export const ToggleDarkMode = (): JSX.Element => {
  const { theme, setTheme } = useTheme();
  const isDark = theme === Theme.DARK;

  // setTheme persists the choice in the theme cookie session, so it survives reloads
  const handleToggle = (): void => {
    setTheme(isDark ? Theme.LIGHT : Theme.DARK, Preference.SELECTED);
  };

  return (
    <Tooltip title={isDark ? "Switch to light mode" : "Switch to dark mode"}>
      <button
        type="button"
        aria-label="Toggle dark mode"
        aria-pressed={isDark}
        onClick={handleToggle}
        className="flex h-[24px] w-[24px] items-center justify-center rounded-full text-icon hover:bg-background-brand-subtlest hover:text-icon-brand"
      >
        {isDark ? <MdLightMode size={20} /> : <MdDarkMode size={20} />}
      </button>
    </Tooltip>
  );
};
