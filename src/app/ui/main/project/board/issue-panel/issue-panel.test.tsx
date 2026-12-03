import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RouterProvider, createMemoryRouter } from "react-router";
import { Issue, todoIssuesMock1 } from "@domain/issue";
import { projectMock1 } from "@domain/project";
import { userMock1 } from "@domain/user";
import { UserContextProvider } from "@app/store/user.store";
import { ProjectContextProvider } from "@app/ui/main/project/project.store";
import { IssuePanel } from "./issue-panel.view";

const existingIssue = todoIssuesMock1[0];

/** How long the confirmation stays next to the button after a copy. */
const CONFIRMATION_MS = 2500;

/**
 * The green token on the check that replaces the copy icon: `text-font-success`
 * here, `text-icon-accent-green` where the tick is 20px and needs the darker
 * green to read as green at all.
 */
const GREEN_CHECK_CLASSES = ["text-font-success", "text-icon-accent-green"];

/**
 * How the "Copied" wording is carried: a green label beside the button, or —
 * once the check alone became the confirmation — screen-reader-only text
 * behind it. Either way it is not plain, uncoloured, visible text.
 */
const CONFIRMATION_TEXT_CLASSES = ["text-font-success", "sr-only"];

const renderIssuePanel = (issue?: Issue) => {
  const router = createMemoryRouter([
    { path: "/", element: <IssuePanel issue={issue} /> },
  ]);

  return render(
    <UserContextProvider user={userMock1}>
      <ProjectContextProvider project={projectMock1}>
        <RouterProvider router={router} />
      </ProjectContextProvider>
    </UserContextProvider>
  );
};

const stubClipboard = (writeText: (text: string) => Promise<void>): void => {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
};

const copyButton = (): HTMLElement =>
  screen.getByRole("button", { name: "Copy issue ID" });

const hasAnyClass = (element: Element | null, classes: string[]): boolean =>
  classes.some((className) => element?.classList.contains(className) ?? false);

const copyIcon = (): Element | null => copyButton().querySelector("svg");

const confirmation = (): HTMLElement | null => screen.queryByRole("status");

/** What the panel announces about the copy; empty when it says nothing. */
const confirmationText = (): string => confirmation()?.textContent ?? "";

const clickCopy = async (): Promise<void> => {
  fireEvent.click(copyButton());
  // The clipboard write resolves on a microtask.
  await act(async () => {});
};

describe("IssuePanel copy issue ID", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    Reflect.deleteProperty(navigator, "clipboard");
  });

  it("copies the issue ID shown in the panel and confirms it for 2.5s", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubClipboard(writeText);
    renderIssuePanel(existingIssue);

    expect(screen.getByText(existingIssue.id)).toBeInTheDocument();
    expect(copyButton()).toHaveAttribute("title", "Copy issue ID");
    expect(confirmationText()).toBe("");
    expect(hasAnyClass(copyIcon(), GREEN_CHECK_CLASSES)).toBe(false);

    await clickCopy();

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith(existingIssue.id);
    expect(confirmationText()).toBe("Copied");
    expect(hasAnyClass(confirmation(), CONFIRMATION_TEXT_CLASSES)).toBe(true);
    expect(hasAnyClass(copyIcon(), GREEN_CHECK_CLASSES)).toBe(true);

    // A second copy restarts the confirmation window instead of letting the
    // first one expire early.
    act(() => {
      vi.advanceTimersByTime(CONFIRMATION_MS - 500);
    });
    await clickCopy();
    expect(writeText).toHaveBeenCalledTimes(2);
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(confirmationText()).toBe("Copied");

    act(() => {
      vi.advanceTimersByTime(CONFIRMATION_MS - 500 - 1);
    });
    expect(confirmationText()).toBe("Copied");

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(confirmationText()).toBe("");
    expect(hasAnyClass(copyIcon(), GREEN_CHECK_CLASSES)).toBe(false);
  });

  it("shows no copy button while a new issue is being created", () => {
    stubClipboard(vi.fn().mockResolvedValue(undefined));
    renderIssuePanel();

    expect(screen.getByText("Create new issue")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Copy issue ID" })
    ).not.toBeInTheDocument();
  });

  it("says it could not copy when the clipboard rejects the write", async () => {
    stubClipboard(vi.fn().mockRejectedValue(new Error("Clipboard denied")));
    renderIssuePanel(existingIssue);

    await clickCopy();

    expect(confirmationText()).toBe("Could not copy");
    expect(hasAnyClass(confirmation(), ["text-font-danger"])).toBe(true);
    expect(hasAnyClass(copyIcon(), GREEN_CHECK_CLASSES)).toBe(false);
  });

  it("says it could not copy when the browser has no clipboard API", async () => {
    renderIssuePanel(existingIssue);

    await clickCopy();

    expect(confirmationText()).toBe("Could not copy");
  });
});
