// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createRoutesStub } from "react-router";
import { Category, CategoryType } from "@domain/category";
import { Issue } from "@domain/issue";
import { priorityHigh, priorityLow, priorityMedium } from "@domain/priority";
import { Project } from "@domain/project";
import { userMock1 } from "@domain/user";
import { BoardView } from "@app/ui/main/project/board";

// The board renders the issues of every column sorted by priority (highest
// first) and, between issues of the same priority, newest created first.
// These tests read that order back from the rendered markup, so they fail if
// the comparator or the wiring of the columns to it breaks.

const buildIssue = (
  name: string,
  priority: Issue["priority"],
  createdAt: number
): Issue => ({
  id: `${name.toLowerCase()}-id`,
  name,
  reporter: userMock1,
  asignee: userMock1,
  comments: [],
  priority,
  createdAt,
  updatedAt: createdAt,
});

const buildCategory = (
  type: CategoryType,
  name: string,
  order: number,
  issues: Issue[]
): Category => ({
  id: `${type.toLowerCase()}-category`,
  type,
  name,
  issues,
  order,
});

const buildProject = (categories: Category[]): Project => ({
  id: "board-sort-project",
  name: "Board sort project",
  description: "Project used to check the order of the board columns",
  users: [userMock1],
  categories,
  image: "",
  createdAt: 1,
});

const renderBoard = (project: Project): string => {
  const BoardStub = createRoutesStub([
    { path: "/", Component: () => <BoardView project={project} /> },
  ]);

  return renderToStaticMarkup(<BoardStub />);
};

/** The issue names given, in the order they appear in the rendered board. */
const orderAsRendered = (markup: string, names: string[]): string[] => {
  const positions = names.map((name) => {
    const at = markup.indexOf(name);
    if (at === -1) {
      throw new Error(`The board does not render an issue named "${name}"`);
    }
    return { name, at };
  });

  return positions.sort((a, b) => a.at - b.at).map(({ name }) => name);
};

describe("board column issue order", () => {
  it("renders the issues of a column by priority, highest first", () => {
    const project = buildProject([
      buildCategory("TODO", "To do", 0, [
        // Created dates run opposite to priority on purpose: the order has to
        // come from the priority and not from how recently an issue was created.
        buildIssue("MEDIUM-AND-OLDEST", priorityMedium, 1_000),
        buildIssue("LOW-AND-NEWEST", priorityLow, 9_000),
        buildIssue("HIGH-AND-MIDDLE", priorityHigh, 5_000),
      ]),
    ]);

    const rendered = orderAsRendered(renderBoard(project), [
      "MEDIUM-AND-OLDEST",
      "LOW-AND-NEWEST",
      "HIGH-AND-MIDDLE",
    ]);

    expect(rendered).toEqual([
      "HIGH-AND-MIDDLE",
      "MEDIUM-AND-OLDEST",
      "LOW-AND-NEWEST",
    ]);
  });

  it("renders the most recently created of two same-priority issues first", () => {
    const project = buildProject([
      buildCategory("TODO", "To do", 0, [
        buildIssue("SAME-PRIORITY-OLDEST", priorityMedium, 1_000),
        buildIssue("SAME-PRIORITY-NEWEST", priorityMedium, 9_000),
        buildIssue("SAME-PRIORITY-MIDDLE", priorityMedium, 5_000),
      ]),
    ]);

    const rendered = orderAsRendered(renderBoard(project), [
      "SAME-PRIORITY-OLDEST",
      "SAME-PRIORITY-NEWEST",
      "SAME-PRIORITY-MIDDLE",
    ]);

    expect(rendered).toEqual([
      "SAME-PRIORITY-NEWEST",
      "SAME-PRIORITY-MIDDLE",
      "SAME-PRIORITY-OLDEST",
    ]);
  });

  it("sorts each column on its own and leaves the project's own issues untouched", () => {
    const project = buildProject([
      buildCategory("TODO", "To do", 0, [
        buildIssue("TODO-LOW-NEWEST", priorityLow, 9_000),
        buildIssue("TODO-HIGH-OLDEST", priorityHigh, 1_000),
      ]),
      buildCategory("IN_PROGRESS", "In progress", 1, [
        buildIssue("PROGRESS-MEDIUM-OLDEST", priorityMedium, 1_000),
        buildIssue("PROGRESS-MEDIUM-NEWEST", priorityMedium, 9_000),
        buildIssue("PROGRESS-HIGH", priorityHigh, 5_000),
      ]),
    ]);

    const markup = renderBoard(project);
    const secondColumnAt = markup.indexOf("In progress");
    const todoColumn = markup.slice(0, secondColumnAt);
    const inProgressColumn = markup.slice(secondColumnAt);

    expect(
      orderAsRendered(todoColumn, ["TODO-LOW-NEWEST", "TODO-HIGH-OLDEST"])
    ).toEqual(["TODO-HIGH-OLDEST", "TODO-LOW-NEWEST"]);
    expect(
      orderAsRendered(inProgressColumn, [
        "PROGRESS-MEDIUM-OLDEST",
        "PROGRESS-MEDIUM-NEWEST",
        "PROGRESS-HIGH",
      ])
    ).toEqual([
      "PROGRESS-HIGH",
      "PROGRESS-MEDIUM-NEWEST",
      "PROGRESS-MEDIUM-OLDEST",
    ]);
    // Sorting the columns must not reorder the issues handed in by the loader.
    expect(
      project.categories.map((category) =>
        category.issues.map(({ name }) => name)
      )
    ).toEqual([
      ["TODO-LOW-NEWEST", "TODO-HIGH-OLDEST"],
      ["PROGRESS-MEDIUM-OLDEST", "PROGRESS-MEDIUM-NEWEST", "PROGRESS-HIGH"],
    ]);
  });
});
