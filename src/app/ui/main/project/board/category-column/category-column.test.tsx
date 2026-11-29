import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { categoriesMock1 } from "@domain/category";
import { todoIssuesMock1 } from "@domain/issue";
import { projectMock1 } from "@domain/project";
import { ProjectContextProvider } from "@app/ui/main/project/project.store";
import { CategoryColumn } from "./category-column";

const BOARD_URL = "/projects/jira-clone/board";

const renderColumn = (search: string): HTMLElement => {
  const Column = (): JSX.Element => (
    <CategoryColumn
      category={categoriesMock1[0]}
      isDragging={false}
      submittingIssues={[]}
      setSubmittingIssues={() => {}}
      handleDragging={() => {}}
    />
  );
  const Stub = createRoutesStub([
    { path: "/projects/:projectId/board", Component: Column },
  ]);
  const { container } = render(
    <ProjectContextProvider project={projectMock1}>
      <DndProvider backend={HTML5Backend}>
        <Stub initialEntries={[`${BOARD_URL}${search}`]} />
      </DndProvider>
    </ProjectContextProvider>
  );

  return container;
};

// The first link of a column is the button that creates an issue in it, the rest are
// one per card.
const links = (container: HTMLElement): (string | null)[] =>
  [...container.querySelectorAll("a")].map((link) => link.getAttribute("href"));

describe("CategoryColumn", () => {
  it("links its cards and its create-issue button with the canonical sort, in any letter case", () => {
    const expected = [
      `${BOARD_URL}/issue/new?category=TODO&sortBy=priority`,
      ...todoIssuesMock1.map(
        (issue) => `${BOARD_URL}/issue/${issue.id}?sortBy=priority`
      ),
    ];

    expect(links(renderColumn("?sortBy=pRiOrItY"))).toEqual(expected);
    expect(links(renderColumn("?sortBy=priority"))).toEqual(expected);
  });

  it("links its cards and its create-issue button without a sort when the sort is unknown or missing", () => {
    for (const search of ["?sortBy=nope", "?sortBy=", ""]) {
      const hrefs = links(renderColumn(search));

      expect(hrefs[0]).toBe(`${BOARD_URL}/issue/new?category=TODO`);
      expect(hrefs.slice(1)).toEqual(
        todoIssuesMock1.map((issue) => `${BOARD_URL}/issue/${issue.id}`)
      );
    }
  });
});
