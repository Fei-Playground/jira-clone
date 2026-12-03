import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import { Issue, todoIssuesMock1 } from "@domain/issue";
import { projectMock1 } from "@domain/project";
import { ProjectContextProvider } from "@app/ui/main/project";
import { withMainContext, withRemixStub } from "@app/stories/utils";
import { IssuePanel } from "./issue-panel.view";

const issue = todoIssuesMock1[0];

const writeText = vi.fn<(text: string) => Promise<void>>();

// userEvent.setup() installs a clipboard stub of its own, so the stub under test
// has to be (re)applied once the user is ready.
const applyClipboard = (): void => {
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
};

const setupUser = (): ReturnType<typeof userEvent.setup> => {
  const user = userEvent.setup();
  applyClipboard();
  return user;
};

const renderIssuePanel = (issueToShow?: Issue): void => {
  render(
    <ProjectContextProvider project={projectMock1}>
      {withRemixStub(withMainContext(() => <IssuePanel issue={issueToShow} />))}
    </ProjectContextProvider>
  );
};

const copyButton = (): HTMLElement =>
  screen.getByRole("button", { name: "Copy issue ID" });

// jsdom ships no matchMedia, which the ThemeProvider inside the panel needs.
beforeAll(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: (query: string): MediaQueryList =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }) as unknown as MediaQueryList,
  });
});

beforeEach(() => {
  writeText.mockReset();
  writeText.mockResolvedValue(undefined);
  applyClipboard();
});

describe("IssuePanel", () => {
  it("copies the issue id from the title row", async () => {
    const user = setupUser();
    renderIssuePanel(issue);

    expect(screen.getByDisplayValue(issue.name)).toBeInTheDocument();

    await user.click(copyButton());

    expect(writeText).toHaveBeenCalledWith(issue.id);
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
  });

  it("does not offer to copy an id while creating a new issue", () => {
    renderIssuePanel();

    expect(
      screen.queryByRole("button", { name: "Copy issue ID" })
    ).not.toBeInTheDocument();
    expect(screen.getByText("Create new issue")).toBeInTheDocument();
  });
});
