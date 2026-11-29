import "@testing-library/jest-dom/vitest";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { Category } from "@domain/category";
import { Issue } from "@domain/issue";
import { Project, projectMock2 } from "@domain/project";
import { BoardView } from "@app/ui/main/project/board";

// jsdom implements neither: the board subscribes to the issue-event SSE stream and
// Radix ScrollArea measures its viewport with a ResizeObserver.
globalThis.EventSource = class {
  addEventListener(): void {}
  removeEventListener(): void {}
  close(): void {}
} as unknown as typeof EventSource;

globalThis.ResizeObserver = class {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
};

type Submission = Record<string, string>;

interface RenderedBoard {
  submissions: Submission[];
  showProject: (project: Project) => void;
}

const renderBoard = (project: Project): RenderedBoard => {
  const submissions: Submission[] = [];
  let updateProject: (project: Project) => void = () => {};

  // Stands in for the board route: the loader's project arrives as a prop and a
  // revalidated one arrives as a new one, without remounting the board.
  const Board = (): JSX.Element => {
    const [currentProject, setCurrentProject] = useState<Project>(project);
    updateProject = setCurrentProject;
    return <BoardView project={currentProject} />;
  };

  const RemixStub = createRoutesStub([
    {
      path: "/",
      Component: Board,
      action: async ({ request }) => {
        const formData = await request.formData();
        submissions.push(Object.fromEntries(formData.entries()) as Submission);
        // The board action answers a category update with 201 and no body.
        return null;
      },
    },
  ]);

  render(<RemixStub />);

  return {
    submissions,
    showProject: (nextProject: Project) => {
      act(() => updateProject(nextProject));
    },
  };
};

/** The column's header row, holding the title and the issue count. */
const columnHeaderOf = (columnName: string): HTMLElement =>
  screen.getByText(columnName).closest("div") as HTMLElement;

/** The column itself, which is the drop target. */
const columnOf = (columnName: string): HTMLElement =>
  columnHeaderOf(columnName).parentElement as HTMLElement;

/** What the header reads: the title and the count sit in sibling spans. */
const headerTextOf = (columnName: string): string =>
  columnHeaderOf(columnName).textContent ?? "";

/** The draggable card wrapper of an issue, or null while it cannot be dragged. */
const draggableCardOf = (issueName: string): HTMLElement | null =>
  screen.getByText(issueName).closest('[draggable="true"]');

const dragCardTo = (issueName: string, columnName: string): void => {
  const card = screen.getByText(issueName);
  const dragNode = card.closest('[draggable="true"]') as HTMLElement;
  const target = columnOf(columnName);
  const dataTransfer = {
    dropEffect: "",
    effectAllowed: "",
    files: [],
    items: [],
    types: [],
    setData: () => {},
    getData: () => "",
    clearData: () => {},
    setDragImage: () => {},
  };

  fireEvent.dragStart(dragNode, { dataTransfer });
  fireEvent.dragEnter(target, { dataTransfer });
  fireEvent.dragOver(target, { dataTransfer });
  fireEvent.drop(target, { dataTransfer });
  fireEvent.dragEnd(dragNode, { dataTransfer });
};

const withIssueMoved = (
  project: Project,
  issue: Issue,
  from: Category,
  to: Category
): Project => ({
  ...project,
  categories: project.categories.map((category) => {
    if (category.id === from.id) {
      return {
        ...category,
        issues: category.issues.filter(({ id }) => id !== issue.id),
      };
    }

    if (category.id === to.id) {
      return { ...category, issues: [...category.issues, issue] };
    }

    return category;
  }),
});

describe("board column issue counts", () => {
  it("shows each column's count next to its title, including (0) on an empty column", () => {
    renderBoard(projectMock2);

    const [todo, inProgress, done] = projectMock2.categories;

    expect(headerTextOf(todo.name)).toBe(`${todo.name}(${todo.issues.length})`);
    expect(headerTextOf(inProgress.name)).toBe(
      `${inProgress.name}(${inProgress.issues.length})`
    );
    expect(headerTextOf(done.name)).toBe(`${done.name}(0)`);

    // The empty column still shows its count, next to the empty state...
    expect(
      within(columnOf(done.name)).getByText("No issues found")
    ).toBeInTheDocument();
    expect(
      within(columnOf(todo.name)).queryByText("No issues found")
    ).not.toBeInTheDocument();

    // ...and a column with issues shows every card it counts.
    todo.issues.forEach((issue) => {
      expect(
        within(columnOf(todo.name)).getByText(issue.name)
      ).toBeInTheDocument();
    });
  });

  it("submits the new column on a drop and moves the count with the card", async () => {
    const { submissions, showProject } = renderBoard(projectMock2);

    const [todo, inProgress, done] = projectMock2.categories;
    const issue = inProgress.issues[0];

    dragCardTo(issue.name, done.name);

    await waitFor(() => expect(submissions).toHaveLength(1));
    expect(submissions[0]).toEqual({
      _action: "updateIssueCategory",
      issueId: issue.id,
      categoryId: done.id,
    });

    // The card is held back until the revalidated board data arrives.
    expect(draggableCardOf(issue.name)).toBeNull();

    showProject(withIssueMoved(projectMock2, issue, inProgress, done));

    expect(headerTextOf(todo.name)).toBe(`${todo.name}(2)`);
    expect(headerTextOf(inProgress.name)).toBe(`${inProgress.name}(0)`);
    expect(headerTextOf(done.name)).toBe(`${done.name}(1)`);
    expect(draggableCardOf(issue.name)).not.toBeNull();
  });

  it("does not submit when a card is dropped in the column it is already in", () => {
    const { submissions } = renderBoard(projectMock2);

    const [, inProgress] = projectMock2.categories;
    const issue = inProgress.issues[0];

    dragCardTo(issue.name, inProgress.name);

    expect(submissions).toHaveLength(0);
    expect(headerTextOf(inProgress.name)).toBe(
      `${inProgress.name}(${inProgress.issues.length})`
    );
    expect(draggableCardOf(issue.name)).not.toBeNull();
  });
});
