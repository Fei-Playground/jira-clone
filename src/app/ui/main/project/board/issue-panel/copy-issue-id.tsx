import { useEffect, useRef, useState } from "react";
import { MdCheck, MdContentCopy, MdErrorOutline } from "react-icons/md";
import { Button } from "@app/components/button";

/** How long the checkmark / error icon stays on the button. */
const FEEDBACK_TIMEOUT_MS = 2000;

/**
 * Copies the issue identifier to the clipboard. The button keeps its label and
 * only its icon changes for a moment, so the confirmation sits on the button
 * itself and the button never changes width.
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
    <>
      <Button
        type="button"
        color="neutral"
        variant="text"
        className="mt-1 shrink-0"
        onClick={copyIssueId}
        aria-label="Copy issue ID"
      >
        <CopyIssueIdIcon status={status} />
        Copy issue ID
      </Button>
      {/* The icon change alone says nothing to a screen reader. */}
      <span role="status" className="sr-only">
        {STATUS_ANNOUNCEMENT[status]}
      </span>
    </>
  );
};

const CopyIssueIdIcon = ({ status }: CopyIssueIdIconProps): JSX.Element => {
  if (status === "copied") {
    return <MdCheck aria-hidden className="text-icon-accent-green" />;
  }

  if (status === "failed") {
    return <MdErrorOutline aria-hidden className="text-icon-danger" />;
  }

  return <MdContentCopy aria-hidden />;
};

type CopyStatus = "idle" | "copied" | "failed";

const STATUS_ANNOUNCEMENT: Record<CopyStatus, string> = {
  idle: "",
  copied: "Copied",
  failed: "Could not copy the issue ID",
};

interface CopyIssueIdProps {
  issueId: string;
}

interface CopyIssueIdIconProps {
  status: CopyStatus;
}
