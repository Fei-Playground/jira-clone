import { useEffect, useRef, useState } from "react";
import { MdCheck, MdContentCopy } from "react-icons/md";
import { Button } from "@app/components/button";

/** How long the "Copied" / "Couldn't copy" feedback stays on the button. */
const FEEDBACK_TIMEOUT_MS = 2000;

/**
 * Copies the issue identifier to the clipboard. The confirmation replaces the
 * button's own label, so it is visible without hovering the button.
 */
export const CopyIssueId = ({ issueId }: CopyIssueIdProps): JSX.Element => {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const feedbackTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );

  useEffect(() => () => clearTimeout(feedbackTimeout.current), []);

  const showFeedback = (nextStatus: CopyStatus): void => {
    setStatus(nextStatus);
    clearTimeout(feedbackTimeout.current);
    feedbackTimeout.current = setTimeout(
      () => setStatus("idle"),
      FEEDBACK_TIMEOUT_MS
    );
  };

  const copyIssueId = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(issueId);
      showFeedback("copied");
    } catch {
      showFeedback("failed");
    }
  };

  return (
    <Button
      type="button"
      color={status === "failed" ? "danger" : "neutral"}
      variant="text"
      className="mt-1 min-w-[9rem] shrink-0"
      onClick={copyIssueId}
      aria-label="Copy issue ID"
    >
      {status === "idle" && (
        <>
          <MdContentCopy aria-hidden />
          Copy issue ID
        </>
      )}
      {status === "copied" && (
        <>
          <MdCheck aria-hidden className="text-icon-accent-green" />
          Copied
        </>
      )}
      {status === "failed" && "Couldn't copy"}
    </Button>
  );
};

type CopyStatus = "idle" | "copied" | "failed";

interface CopyIssueIdProps {
  issueId: string;
}
