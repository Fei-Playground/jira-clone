import { useCallback, useRef } from "react";

/**
 * Focus handling for the issue and project panels.
 *
 * The panels are routes, so they are always "open" from Radix's point of view
 * and have no `Dialog.Trigger`. Without this, Radix gives focus back to a
 * trigger that does not exist and keyboard users land on the page body when the
 * panel closes.
 *
 * - On open: remember the control that opened the panel and move focus to the
 *   title field (done here, not with `autoFocus`, so the opener is still the
 *   active element when this runs).
 * - On close: give focus back to that control if it is still on the page.
 */
export const useDialogFocus = () => {
  const openerRef = useRef<HTMLElement | null>(null);

  const onOpenAutoFocus = useCallback((event: Event): void => {
    event.preventDefault();

    const active = document.activeElement;
    openerRef.current = active instanceof HTMLElement ? active : null;

    (event.target as HTMLElement)
      .querySelector<HTMLTextAreaElement>("textarea[name='title']")
      ?.focus();
  }, []);

  const onCloseAutoFocus = useCallback((event: Event): void => {
    const opener = openerRef.current;

    if (opener?.isConnected) {
      event.preventDefault();
      opener.focus();
    }
  }, []);

  return { onOpenAutoFocus, onCloseAutoFocus };
};
