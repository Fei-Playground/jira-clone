import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createRoutesStub } from "react-router";
import { CatchBoundary } from "./$issueId";

const ISSUE_PATH = "/projects/jira-clone/board/issue/not-an-issue";
const BOARD_PATH = "/projects/jira-clone/board";
const MESSAGE = "This issue does not exist. Go to the board page";

const renderMissingIssueDialog = (): void => {
  const Stub = createRoutesStub([
    {
      path: "/projects/:projectId/board/issue/:issueId",
      Component: CatchBoundary,
    },
    {
      path: "/projects/:projectId/board",
      Component: () => <p>Board page</p>,
    },
  ]);

  render(<Stub initialEntries={[ISSUE_PATH]} />);
};

describe("Missing issue dialog", () => {
  it("shows the message on a themed panel that leaves for the board", async () => {
    renderMissingIssueDialog();

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveClass("bg-elevation-surface");
    expect(dialog).not.toHaveClass("bg-background-surface");

    expect(screen.getByRole("link", { name: MESSAGE })).toHaveAttribute(
      "href",
      BOARD_PATH
    );

    // Radix only starts listening for an outside pointerdown after a tick.
    await new Promise((resolve) => setTimeout(resolve, 0));
    fireEvent.pointerDown(document.body);

    expect(await screen.findByText("Board page")).toBeInTheDocument();
  });
});
