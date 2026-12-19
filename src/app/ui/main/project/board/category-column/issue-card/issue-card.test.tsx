// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { MemoryRouter } from "react-router";
import { Issue, todoIssuesMock1 } from "@domain/issue";
import { IssueCard } from "./issue-card";

/**
 * The repo's vitest config asks for jsdom, which is not installed, so these
 * tests render the card on the server and assert the markup a person sees.
 */
const renderCard = (storyPoints?: number): string => {
  const issue = { ...todoIssuesMock1[0], storyPoints } as Issue;

  return renderToStaticMarkup(
    <DndProvider backend={HTML5Backend}>
      <MemoryRouter>
        <IssueCard
          issue={issue}
          categoryId="5168b8dd-fc1d-4e0e-9b55-fa7b7a9d0c38"
          isSubmitting={false}
          handleDragging={() => {}}
        />
      </MemoryRouter>
    </DndProvider>
  );
};

const sizeLabelIn = (cardHtml: string): string => {
  const label = cardHtml.match(/>([SML]|Unsized)<\/span>/);

  if (!label) throw new Error(`The card shows no size label: ${cardHtml}`);

  return label[1];
};

describe("IssueCard", () => {
  it.each([
    [1, "S"],
    [2, "S"],
    [3, "M"],
    [5, "M"],
    [8, "L"],
    [13, "L"],
  ])(
    "shows the size of an issue with %s story points as %s",
    (storyPoints, size) => {
      expect(sizeLabelIn(renderCard(storyPoints))).toBe(size);
    }
  );

  it("shows the story points behind the size on the card", () => {
    expect(renderCard(8)).toContain(">8 story points<");
    expect(renderCard(1)).toContain(">1 story point<");
  });

  it("shows Unsized for an issue without story points", () => {
    const card = renderCard(undefined);

    expect(sizeLabelIn(card)).toBe("Unsized");
    expect(card).toContain(">No story points<");
  });

  it("shows Unsized for an issue whose story points do not reach the smallest size", () => {
    expect(sizeLabelIn(renderCard(0))).toBe("Unsized");
  });
});
