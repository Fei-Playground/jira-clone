// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createRoutesStub } from "react-router";
import { IssuePanel } from "@app/ui/main/project/board/issue-panel";
import { Preference, Theme, ThemeProvider } from "@app/store/theme.store";
import { UserContextProvider } from "@app/store/user.store";
import { ProjectContextProvider } from "@app/ui/main/project/project.store";
import { Issue, inProgressIssuesMock1 } from "@domain/issue";
import { projectMock1 } from "@domain/project";
import { userMock1 } from "@domain/user";

// The panel lives in a Radix dialog whose content is portalled once the browser
// mounts it, and this environment has no DOM, so the dialog shell is replaced by
// a passthrough. The panel, its save form and its fields are the real ones.
vi.mock("@app/components/dialog", async () => {
  const React = await import("react");
  const Passthrough = ({ children }: { children?: React.ReactNode }) =>
    React.createElement(React.Fragment, null, children);

  return {
    Root: Passthrough,
    Trigger: Passthrough,
    Portal: Passthrough,
    Overlay: Passthrough,
    Content: Passthrough,
    Title: Passthrough,
    Close: Passthrough,
    Description: Passthrough,
  };
});

const issueWith = (dueDate?: number): Issue => ({
  ...inProgressIssuesMock1[0],
  name: "Wire the board",
  dueDate,
});

const renderPanel = (issue?: Issue): string => {
  const Stub = createRoutesStub([
    {
      path: "/",
      Component: () => (
        <ThemeProvider
          specifiedTheme={Theme.LIGHT}
          specifiedPreference={Preference.SELECTED}
        >
          <UserContextProvider user={userMock1}>
            <ProjectContextProvider project={projectMock1}>
              <IssuePanel issue={issue} />
            </ProjectContextProvider>
          </UserContextProvider>
        </ThemeProvider>
      ),
    },
  ]);

  return renderToStaticMarkup(<Stub initialEntries={["/"]} />);
};

/** The panel's save form, or "" when the panel rendered none. */
const formOf = (markup: string): string =>
  /<form[^>]*>[\s\S]*<\/form>/.exec(markup)?.[0] ?? "";

/** The due date field's markup, or "" when the panel does not render one. */
const dueDateFieldOf = (markup: string): string =>
  /<input[^>]*name="dueDate"[^>]*>/.exec(markup)?.[0] ?? "";

const valueOf = (field: string): string | undefined =>
  /\bvalue="([^"]*)"/.exec(field)?.[1];

describe("the due date field in the issue panel", () => {
  it("shows the issue's due date in the form that saves the issue", () => {
    const form = formOf(renderPanel(issueWith(Date.UTC(2026, 11, 22))));
    const field = dueDateFieldOf(form);

    expect(field).toContain('type="date"');
    expect(valueOf(field)).toBe("2026-12-22");
  });

  it("leaves the field empty for an issue saved without a due date", () => {
    const form = formOf(renderPanel(issueWith(undefined)));
    const field = dueDateFieldOf(form);

    expect(field).not.toBe("");
    expect(valueOf(field)).toBe("");
  });

  it("starts empty in the same panel when a new issue is created", () => {
    const form = formOf(renderPanel(undefined));
    const field = dueDateFieldOf(form);

    expect(field).not.toBe("");
    expect(valueOf(field)).toBe("");
  });
});
