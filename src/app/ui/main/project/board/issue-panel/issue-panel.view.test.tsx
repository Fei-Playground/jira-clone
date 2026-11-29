import { describe, expect, it } from "vitest";
import { render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, useLocation } from "react-router";
import { inProgressIssuesMock1, todoIssuesMock1 } from "@domain/issue";
import type { Issue } from "@domain/issue";
import { projectMock1 } from "@domain/project";
import { userMock1 } from "@domain/user";
import { UserContextProvider } from "@app/store/user.store";
import { ProjectContextProvider } from "@app/ui/main/project/project.store";
import { IssuePanel } from "./issue-panel.view";

const BoardUrl = (): JSX.Element => {
  const location = useLocation();

  return <p>{`${location.pathname}${location.search}`}</p>;
};

const renderPanel = (issue: Issue | undefined, url: string): HTMLElement => {
  const Panel = (): JSX.Element => (
    <>
      <IssuePanel issue={issue} />
      <BoardUrl />
    </>
  );
  const Stub = createRoutesStub([
    { path: "/projects/:projectId/board/issue/:issueId", Component: Panel },
    { path: "/projects/:projectId/board", Component: BoardUrl },
  ]);
  const { container } = render(
    <UserContextProvider user={userMock1}>
      <ProjectContextProvider project={projectMock1}>
        <Stub initialEntries={[url]} />
      </ProjectContextProvider>
    </UserContextProvider>
  );

  return container;
};

const panelText = (container: HTMLElement): string =>
  container.textContent ?? "";

const ISSUE_URL =
  "/projects/jira-clone/board/issue/4db55cbf-222d-424a-b23b-08e61534c706";

describe("IssuePanel", () => {
  it("shows the created and updated timestamps of the issue date-first", () => {
    // The mocks carry "2022-01-18 11:00" and "2022-01-23 15:28" as local times.
    const text = panelText(
      renderPanel(todoIssuesMock1[0], `${ISSUE_URL}?sortBy=pRiOrItY`)
    );

    expect(text).toContain("Created at:");
    expect(text).toContain("18 Jan 2022 · 11:00");
    expect(text).toContain("Updated at:");
    expect(text).toContain("23 Jan 2022 · 15:28");
    // The issue has two comments, and their timestamps are shown the same way, so all
    // four timestamps of the panel are date-first, day-month-year, 24-hour.
    expect(text.match(/\d{2} [A-Z][a-z]{2} \d{4} · \d{2}:\d{2}/g)).toHaveLength(
      4
    );
    expect(text).not.toMatch(/\d{1,2}:\d{2}\s?(am|pm)/i);
  });

  it("shows the timestamps of any issue date-first, with the time padded to two digits", () => {
    const text = panelText(renderPanel(inProgressIssuesMock1[1], ISSUE_URL));

    expect(text).toContain("18 Jan 2022 · 11:00");
    expect(text).toContain("23 Jan 2022 · 17:50");
    expect(panelText(renderPanel(todoIssuesMock1[0], ISSUE_URL))).toContain(
      "23 Jan 2022 · 15:28"
    );
  });

  it("opens the create-issue panel from a board URL with a mixed-case or an unknown sort", () => {
    for (const search of ["?sortBy=pRiOrItY", "?sortBy=nope"]) {
      const text = panelText(renderPanel(undefined, `${ISSUE_URL}${search}`));

      expect(text).toContain("Create new issue");
      expect(text).toContain("Just now");
    }
  });

  it("opens from a board URL that carries a mixed-case sort and returns to the board when it closes", async () => {
    const user = userEvent.setup();
    const container = renderPanel(
      todoIssuesMock1[0],
      `${ISSUE_URL}?sortBy=pRiOrItY`
    );

    expect(panelText(container)).toContain("HINT: Check network status");

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(container.querySelector("p")?.textContent).toBe(
        "/projects/jira-clone/board"
      );
    });
  });
});
