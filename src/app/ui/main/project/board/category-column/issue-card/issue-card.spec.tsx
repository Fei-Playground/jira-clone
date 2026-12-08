import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { inProgressIssuesMock1 } from "@domain/issue";
import { withRemixStub } from "@app/stories/utils";
import { IssueCard, IssueCardContent } from "./issue-card";

const renderCard = (priorityId: "low" | "medium" | "high"): void => {
  render(
    withRemixStub(
      <IssueCardContent
        link="issue/1234"
        name="Fix the login bug"
        priorityId={priorityId}
        idPrefix="1234"
        isSubmitting={false}
      />
    )
  );
};

describe("IssueCardContent priority flag", () => {
  it("names the flag inside the card after the issue's priority", () => {
    renderCard("high");

    expect(screen.getByRole("img")).toHaveAccessibleName("High priority");
  });

  it("keeps the issue name and id in the card link's accessible name", () => {
    renderCard("low");

    expect(screen.getByRole("link")).toHaveAccessibleName(/Fix the login bug/);
    expect(screen.getByText("1234")).toBeInTheDocument();
  });
});

describe("IssueCard priority flag", () => {
  it("names the flag of the issue the board card renders", () => {
    const [issue] = inProgressIssuesMock1;

    render(
      withRemixStub(
        <DndProvider backend={HTML5Backend}>
          <IssueCard
            issue={issue}
            categoryId="1"
            isSubmitting={false}
            handleDragging={() => undefined}
          />
        </DndProvider>
      )
    );

    const cardLink = screen.getByRole("link");

    expect(within(cardLink).getByRole("img")).toHaveAccessibleName(
      "High priority"
    );
    expect(cardLink).toHaveAccessibleName(/High priority/);
  });
});
