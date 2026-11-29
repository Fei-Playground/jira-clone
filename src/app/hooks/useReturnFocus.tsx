import { useEffect, useRef } from "react";

/**
 * Remembers the element that had focus before a panel opened and gives it back
 * once the panel closes, so a keyboard user lands where they were instead of at
 * the top of the page. The element is read on the first render, before the
 * dialog moves focus inside itself.
 */
export const useReturnFocus = (isOpen: boolean): void => {
  const previouslyFocusedRef = useRef<HTMLElement | null>(
    typeof document !== "undefined"
      ? (document.activeElement as HTMLElement | null)
      : null
  );

  useEffect(() => {
    if (isOpen) return;

    const previouslyFocused = previouslyFocusedRef.current;

    if (
      previouslyFocused &&
      previouslyFocused !== document.body &&
      document.contains(previouslyFocused)
    ) {
      previouslyFocused.focus();
    }
  }, [isOpen]);
};
