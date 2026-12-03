import "@testing-library/jest-dom/vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import type { FormEvent, ReactElement } from "react";
import { MdCheck, MdContentCopy, MdErrorOutline } from "react-icons/md";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { CopyIssueId } from "./copy-issue-id";

const ISSUE_ID = "3f1c2a4e-9b7d-4a5e-8c6f-0d1e2f3a4b5c";
const COPY_BUTTON_NAME = "Copy issue ID";

/** The feedback icons carry no accessible name, so their glyphs are what tells them apart. */
const iconGlyph = (element: HTMLElement): string | undefined =>
  element.querySelector("svg")?.innerHTML;

const iconGlyphOf = (icon: ReactElement): string | undefined => {
  const { container, unmount } = render(icon);
  const glyph = iconGlyph(container);
  unmount();
  return glyph;
};

/** The icon is decorative — hidden from assistive tech, while the status line carries the message. */
const expectFeedbackIcon = (
  button: HTMLElement,
  glyph: string | undefined
): void => {
  expect(iconGlyph(button)).toBe(glyph);
  expect(button.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
};

const writeText = vi.fn<(text: string) => Promise<void>>();

let copyGlyph: string | undefined;
let checkGlyph: string | undefined;
let errorGlyph: string | undefined;

beforeAll(() => {
  copyGlyph = iconGlyphOf(<MdContentCopy />);
  checkGlyph = iconGlyphOf(<MdCheck />);
  errorGlyph = iconGlyphOf(<MdErrorOutline />);
});

beforeEach(() => {
  writeText.mockReset();
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
});

afterEach(() => {
  vi.useRealTimers();
});

const copyButton = (): HTMLElement =>
  screen.getByRole("button", { name: COPY_BUTTON_NAME });

/** The click handler awaits the clipboard write, so the state update lands a microtask later. */
const clickCopy = async (button: HTMLElement): Promise<void> => {
  await act(async () => {
    fireEvent.click(button);
  });
};

describe("CopyIssueId", () => {
  it("keeps its label and swaps only the icon for a green checkmark once copied", async () => {
    writeText.mockResolvedValue(undefined);
    render(<CopyIssueId issueId={ISSUE_ID} />);
    const button = copyButton();
    const idleClasses = button.className;

    await clickCopy(button);

    expect(writeText).toHaveBeenCalledWith(ISSUE_ID);
    expect(button).toHaveTextContent(COPY_BUTTON_NAME);
    expectFeedbackIcon(button, checkGlyph);
    expect(button.querySelector("svg")).toHaveClass("text-icon-accent-green");
    // The button keeps the width it had: only the icon moves, and it may not shrink.
    expect(button.className).toBe(idleClasses);
    expect(button).toHaveClass("shrink-0");
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
    // Nothing else shows on screen: the confirmation line is for screen readers only.
    expect(screen.getByRole("status")).toHaveClass("sr-only");
  });

  it("puts the copy icon back after two seconds", async () => {
    vi.useFakeTimers();
    writeText.mockResolvedValue(undefined);
    render(<CopyIssueId issueId={ISSUE_ID} />);
    const button = copyButton();

    await clickCopy(button);
    expectFeedbackIcon(button, checkGlyph);

    act(() => {
      vi.advanceTimersByTime(1999);
    });
    expectFeedbackIcon(button, checkGlyph);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expectFeedbackIcon(button, copyGlyph);
    expect(button.querySelector("svg")).not.toHaveClass(
      "text-icon-accent-green"
    );
    expect(screen.getByRole("status")).toHaveTextContent("");
  });

  it("shows a red warning icon when the clipboard write fails", async () => {
    writeText.mockRejectedValue(new Error("clipboard unavailable"));
    render(<CopyIssueId issueId={ISSUE_ID} />);
    const button = copyButton();
    const idleClasses = button.className;

    await clickCopy(button);

    expectFeedbackIcon(button, errorGlyph);
    expect(button.querySelector("svg")).toHaveClass("text-icon-danger");
    expect(button).toHaveTextContent(COPY_BUTTON_NAME);
    // The failure is shown by the icon alone — the button keeps its neutral styling.
    expect(button.className).toBe(idleClasses);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Could not copy the issue ID"
    );
  });

  it("copies without submitting the issue form it sits in", async () => {
    writeText.mockResolvedValue(undefined);
    const onSubmit = vi.fn((event: FormEvent<HTMLFormElement>) =>
      event.preventDefault()
    );
    render(
      <form onSubmit={onSubmit}>
        <CopyIssueId issueId={ISSUE_ID} />
      </form>
    );

    await clickCopy(copyButton());

    expect(writeText).toHaveBeenCalledWith(ISSUE_ID);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
