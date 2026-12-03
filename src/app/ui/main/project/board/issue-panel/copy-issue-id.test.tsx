import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { todoIssuesMock1 } from "@domain/issue";
import { CopyIssueId } from "./copy-issue-id";

const issueId = todoIssuesMock1[0].id;

const writeText = vi.fn<(text: string) => Promise<void>>();

// userEvent.setup() installs a clipboard stub of its own, so the stub under test
// has to be (re)applied once the user is ready.
let clipboard: { writeText: unknown } | undefined = { writeText };

const applyClipboard = (): void => {
  Object.defineProperty(navigator, "clipboard", {
    value: clipboard,
    configurable: true,
  });
};

const setClipboard = (
  nextClipboard: { writeText: unknown } | undefined
): void => {
  clipboard = nextClipboard;
  applyClipboard();
};

const setupUser = (
  options?: Parameters<typeof userEvent.setup>[0]
): ReturnType<typeof userEvent.setup> => {
  const user = userEvent.setup(options);
  applyClipboard();
  return user;
};

const setExecCommand = (execCommand: (command: string) => boolean): void => {
  Object.defineProperty(document, "execCommand", {
    value: execCommand,
    configurable: true,
    writable: true,
  });
};

const copyButton = (): HTMLElement =>
  screen.getByRole("button", { name: "Copy issue ID" });

const confirmation = (): HTMLElement | null => screen.queryByRole("status");

// The green confirmation: the status text carrying the success token, or the
// checkmark that stands in for the copy icon carrying the accent-green token.
const greenConfirmation = (): Element | null =>
  document.querySelector(".text-font-success, .text-icon-accent-green");

beforeEach(() => {
  writeText.mockReset();
  writeText.mockResolvedValue(undefined);
  setClipboard({ writeText });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("CopyIssueId", () => {
  it("copies the issue id to the clipboard and shows the Copied confirmation", async () => {
    const user = setupUser();
    render(<CopyIssueId id={issueId} />);

    expect(confirmation()).not.toBeInTheDocument();
    expect(greenConfirmation()).toBeNull();

    await user.click(copyButton());

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith(issueId);
    expect(confirmation()).toHaveTextContent("Copied");
    expect(greenConfirmation()).not.toBeNull();
  });

  it("clears the confirmation two seconds after the copy", async () => {
    vi.useFakeTimers();
    render(<CopyIssueId id={issueId} />);

    await act(async () => {
      fireEvent.click(copyButton());
    });
    expect(confirmation()).toHaveTextContent("Copied");

    act(() => {
      vi.advanceTimersByTime(1999);
    });
    expect(confirmation()).toHaveTextContent("Copied");

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(confirmation()).not.toBeInTheDocument();
  });

  it("reports the failure when the clipboard rejects the copy", async () => {
    writeText.mockRejectedValue(new Error("NotAllowedError"));
    const user = setupUser();
    render(<CopyIssueId id={issueId} />);

    await user.click(copyButton());

    expect(confirmation()).toHaveTextContent("Couldn't copy");
    expect(confirmation()).toHaveClass("text-font-danger");
  });

  it("copies through the legacy command when the Clipboard API is unavailable", async () => {
    setClipboard(undefined);
    let textInTextarea: string | undefined;
    let command: string | undefined;
    setExecCommand((execCommand) => {
      command = execCommand;
      textInTextarea = document.querySelector("textarea")?.value;
      return true;
    });
    const user = setupUser();
    render(<CopyIssueId id={issueId} />);

    await user.click(copyButton());

    expect(command).toBe("copy");
    expect(textInTextarea).toBe(issueId);
    expect(document.querySelector("textarea")).toBeNull();
    expect(confirmation()).toHaveTextContent("Copied");
  });

  it("reports the failure when the legacy copy command is refused", async () => {
    setClipboard(undefined);
    setExecCommand(() => false);
    const user = setupUser();
    render(<CopyIssueId id={issueId} />);

    await user.click(copyButton());

    expect(confirmation()).toHaveTextContent("Couldn't copy");
    expect(document.querySelector("textarea")).toBeNull();
  });
});
