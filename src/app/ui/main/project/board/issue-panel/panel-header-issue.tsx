import { useEffect, useRef, useState } from "react";
import { Form, Link, useLocation } from "react-router";
import * as AlertDialog from "@app/components/alert-dialog";
import cx from "classix";
import { MdCheck, MdDeleteOutline } from "react-icons/md";
import { IoCloseOutline, IoCopyOutline } from "react-icons/io5";
import { IssueId } from "@domain/issue";
import { TaskIcon } from "@app/components/icons";

export const PanelHeaderIssue = ({
  issueId,
  deleteDisabled,
}: PanelHeaderIssueProps): JSX.Element => {
  const location = useLocation();
  const previousUrl = location.pathname.split("/issue")[0];

  return (
    <div className="flex">
      <span className="flex flex-grow items-center">
        <span className="flex items-center">
          <TaskIcon size={20} />
        </span>
        <span className="ml-1 text-font-subtlest text-opacity-80">
          {issueId || "Create new issue"}
        </span>
        {issueId ? <CopyIssueIdButton issueId={issueId} /> : null}
      </span>
      <DeleteIssueModalDialog disabled={deleteDisabled} />
      <Link
        to={previousUrl}
        className="ml-3 flex cursor-pointer rounded border-none p-0.5 text-icon flex-center hover:bg-background-neutral"
        aria-label="Close issue panel"
      >
        <IoCloseOutline size={32} />
      </Link>
    </div>
  );
};

interface PanelHeaderIssueProps {
  /** The issue identifier, absent while a new issue is being created. */
  issueId?: IssueId;
  deleteDisabled?: boolean;
}

/** How long the checkmark confirmation stays on the button. */
const COPY_CONFIRMATION_MS = 2500;

type CopyStatus = "idle" | "copied" | "failed";

/** Announced to screen readers; the checkmark is the visible confirmation. */
const COPY_STATUS_MESSAGE: Record<CopyStatus, string> = {
  idle: "",
  copied: "Copied",
  failed: "Could not copy",
};

const CopyIssueIdButton = ({
  issueId,
}: CopyIssueIdButtonProps): JSX.Element => {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const confirmationTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (confirmationTimeout.current) clearTimeout(confirmationTimeout.current);
    },
    []
  );

  const showConfirmation = (nextStatus: CopyStatus): void => {
    setStatus(nextStatus);
    if (confirmationTimeout.current) clearTimeout(confirmationTimeout.current);
    confirmationTimeout.current = setTimeout(
      () => setStatus("idle"),
      COPY_CONFIRMATION_MS
    );
  };

  const handleCopy = (): void => {
    if (!("clipboard" in navigator)) {
      showConfirmation("failed");
      return;
    }

    navigator.clipboard.writeText(issueId).then(
      () => showConfirmation("copied"),
      () => showConfirmation("failed")
    );
  };

  return (
    <span className="ml-1 flex items-center">
      <button
        type="button"
        onClick={handleCopy}
        className="flex cursor-pointer rounded border-none p-1.5 text-icon flex-center hover:bg-background-neutral"
        aria-label="Copy issue ID"
        title="Copy issue ID"
      >
        {status === "copied" ? (
          <MdCheck size={20} className="text-icon-accent-green" />
        ) : (
          <IoCopyOutline size={20} />
        )}
      </button>
      <span
        role="status"
        className={cx(
          "font-primary-light text-xs",
          status === "failed" ? "ml-1 text-font-danger" : "sr-only"
        )}
      >
        {COPY_STATUS_MESSAGE[status]}
      </span>
    </span>
  );
};

interface CopyIssueIdButtonProps {
  issueId: IssueId;
}

const DeleteIssueModalDialog = ({
  disabled,
}: DeleteIssueModalDialogProps): JSX.Element => {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger
        className={cx(
          "flex rounded border-none p-1.5 text-icon flex-center",
          disabled
            ? "cursor-not-allowed hover:text-font-disabled"
            : "hover:bg-background-danger hover:text-font-danger"
        )}
        aria-label="Open delete issue dialog"
        disabled={disabled}
        title={disabled ? "This user cannot delete the issue" : "Delete issue"}
      >
        <MdDeleteOutline size={26} />
      </AlertDialog.Trigger>

      <AlertDialog.Portal>
        <AlertDialog.Overlay />
        <AlertDialog.Content>
          <AlertDialog.Title>Delete issue?</AlertDialog.Title>
          <AlertDialog.Description>
            This action is permanent and cannot be undone. Are you sure you want
            to remove this issue completely?
          </AlertDialog.Description>
          <Form method="delete" className="mt-8 flex w-full justify-end gap-4">
            <AlertDialog.Cancel aria-label="Cancel">Cancel</AlertDialog.Cancel>
            <AlertDialog.Action
              name="_action"
              value="delete"
              type="submit"
              aria-label="Delete issue"
            >
              Delete
            </AlertDialog.Action>
          </Form>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
};

interface DeleteIssueModalDialogProps {
  disabled?: boolean;
}
