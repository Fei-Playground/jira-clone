import { useState, forwardRef } from "react";
import cx from "classix";
import { TextareaAutosize } from "@app/components/textarea-autosize";
import { Button } from "@app/components/button/button";
import { textAreOnlySpaces } from "@utils/text-are-only-spaces";

// Form for creating or editing a comment
// forwardRef allows parent to access textarea for focus and cursor manipulation
export const EditBox = forwardRef<HTMLTextAreaElement, EditBoxProps>(
  ({ defaultMessage, autofocus, save, cancel }, ref) => {
    const [message, setMessage] = useState<string>(defaultMessage);
    const [initError, setInitError] = useState<boolean>(false);
    const [isEditing, setIsEditing] = useState<boolean>(false);

    // Message must have content and not be only whitespace
    const messageIsValid = (): boolean => {
      return message.length > 0 && !textAreOnlySpaces(message);
    };

    // Reset form to its initial state after save or cancel
    const resetValues = () => {
      setMessage(defaultMessage);
      setInitError(false);
      setIsEditing(false);
    };

    // Validate and save, or show error message
    const onSave = () => {
      if (messageIsValid()) {
        save(message);
        resetValues();
      } else {
        setInitError(true);
      }
    };

    // Cancel editing and reset form
    const onCancel = () => {
      if (cancel) cancel();
      resetValues();
    };
    // Show save/cancel buttons when textarea is focused
    const onFocus = () => setIsEditing(true);

    // Show error state and custom placeholder if validation failed
    const isError = initError && !messageIsValid();
    const placeholder = isError
      ? "Message cannot be empty"
      : "Add your comment...";

    return (
      <div className="w-full">
        <TextareaAutosize
          ref={ref}
          name="comment"
          value={message}
          setValue={setMessage}
          placeholder={placeholder}
          onFocus={onFocus}
          autofocus={autofocus}
          textareaClassName={cx(
            "min-h-[80px] bg-background-input font-primary-light leading-6 outline outline-2 outline-border-input focus:outline-border-brand",
            isError &&
              "!outline-2 !outline-border-danger placeholder:text-font-danger placeholder:text-opacity-70"
          )}
        />
        <div
          className={cx(
            "mt-2 flex gap-2 text-sm",
            isEditing ? "visible" : "hidden"
          )}
        >
          <Button
            type="button"
            className="px-4 py-2.5"
            onClick={onSave}
            aria-label="Save comment"
          >
            Save
          </Button>
          <Button
            color="neutral"
            variant="text"
            className="px-4 py-2.5"
            onClick={onCancel}
            aria-label="Cancel comment"
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }
);

EditBox.displayName = "EditBox";

interface EditBoxProps {
  defaultMessage: string;
  autofocus?: boolean;
  save: (commentText: string) => void;
  cancel?: () => void;
}
