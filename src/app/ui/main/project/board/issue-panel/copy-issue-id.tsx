import { useEffect, useRef, useState } from "react";
import cx from "classix";
import { MdCheck, MdOutlineContentCopy } from "react-icons/md";
import { Button } from "@app/components/button";
import { IssueId } from "@domain/issue";

// How long the checkmark stays in place of the copy icon after a click.
const CONFIRMATION_DURATION_MS = 2000;

type CopyStatus = "idle" | "copied" | "error";

export const CopyIssueId = ({ id }: Props): JSX.Element => {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const confirmationTimeout = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(confirmationTimeout.current), []);

  const showConfirmation = (nextStatus: CopyStatus): void => {
    setStatus(nextStatus);
    window.clearTimeout(confirmationTimeout.current);
    confirmationTimeout.current = window.setTimeout(
      () => setStatus("idle"),
      CONFIRMATION_DURATION_MS
    );
  };

  const handleCopy = async (): Promise<void> => {
    try {
      await copyTextToClipboard(id);
      showConfirmation("copied");
    } catch {
      showConfirmation("error");
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        color="neutral"
        variant="subtlest"
        className="whitespace-nowrap"
        onClick={handleCopy}
        aria-label="Copy issue ID"
      >
        {status === "copied" ? (
          <MdCheck size={16} className="text-icon-accent-green" aria-hidden />
        ) : (
          <MdOutlineContentCopy size={16} aria-hidden />
        )}
        Copy issue ID
      </Button>
      {/* The checkmark confirms a copy visually, so only a failure needs text. */}
      {status !== "idle" && (
        <span
          role="status"
          className={cx(
            "whitespace-nowrap font-primary-light text-2xs",
            status === "error" ? "text-font-danger" : "sr-only"
          )}
        >
          {status === "copied" ? "Copied" : "Couldn't copy"}
        </span>
      )}
    </div>
  );
};

const copyTextToClipboard = async (text: string): Promise<void> => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  // Fallback for browsers without the async Clipboard API, or a non-secure origin.
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const succeeded = document.execCommand("copy");
  document.body.removeChild(textarea);

  if (!succeeded) throw new Error("The browser rejected the copy command");
};

interface Props {
  id: IssueId;
}
