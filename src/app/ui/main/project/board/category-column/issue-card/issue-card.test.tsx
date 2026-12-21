// @vitest-environment node
// jsdom is not installed in this repo, so the card is checked through its
// server-rendered markup instead of through a live DOM.
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { DndProvider } from "react-dnd";
import type { BackendFactory } from "dnd-core";
import { describe, expect, it } from "vitest";
import type { Issue } from "@domain/issue";
import { todoIssuesMock1 } from "@domain/issue";
import { IssueCard } from "./issue-card";

// The card is dragged through react-dnd, whose HTML5 backend needs a DOM this
// run does not have. Dragging is not what is under test here, so the card is
// rendered with a backend that connects nothing.
const inertBackend: BackendFactory = () => ({
  setup: () => {},
  teardown: () => {},
  connectDragSource: () => () => {},
  connectDragPreview: () => () => {},
  connectDropTarget: () => () => {},
  profile: () => ({}),
});

// A plain date, N days from the day the card renders, so the label the card
// computes from its own "today" is predictable.
const dayFromToday = (offset: number): string => {
  const now = new Date();
  const day = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + offset
  );
  const month = `${day.getMonth() + 1}`.padStart(2, "0");
  const date = `${day.getDate()}`.padStart(2, "0");
  return `${day.getFullYear()}-${month}-${date}`;
};

const issueMock = todoIssuesMock1[0];

const renderCard = (issue: Pick<Issue, "dueDate">): string =>
  renderToStaticMarkup(
    <MemoryRouter>
      <DndProvider backend={inertBackend}>
        <IssueCard
          issue={{ ...issueMock, ...issue }}
          categoryId="c1d6ba1d-3ad5-4d14-b8e9-6db9d5b0b0aa"
          isSubmitting={false}
          handleDragging={() => {}}
        />
      </DndProvider>
    </MemoryRouter>
  );

describe("IssueCard due date label", () => {
  it("shows the label the issue's due date gives, below the title", () => {
    const markup = renderCard({ dueDate: dayFromToday(6) });

    expect(markup).toContain("Due in 6 days");
    expect(markup.indexOf("Due in 6 days")).toBeGreaterThan(
      markup.indexOf(issueMock.name)
    );
  });

  it("keeps a date that is not close yet in subtle text", () => {
    const markup = renderCard({ dueDate: dayFromToday(6) });

    expect(markup).toMatch(
      /class="[^"]*text-font-subtlest[^"]*">Due in 6 days</
    );
    expect(markup).not.toContain("text-font-danger");
    expect(markup).not.toContain("text-font-warning");
  });

  it("marks a date within the next two days as amber", () => {
    for (const offset of [0, 1, 2]) {
      const markup = renderCard({ dueDate: dayFromToday(offset) });

      expect(markup).toContain("text-font-warning");
      expect(markup).not.toContain("text-font-danger");
    }
  });

  it("shows how many days are left", () => {
    expect(renderCard({ dueDate: dayFromToday(6) })).toContain("Due in 6 days");
  });

  it("marks an overdue issue's label as danger, not amber", () => {
    const markup = renderCard({ dueDate: dayFromToday(-2) });

    expect(markup).toContain("Overdue");
    expect(markup).toContain("text-font-danger");
    expect(markup).not.toContain("text-font-warning");
  });

  it("shows no label when the issue has no due date", () => {
    const markup = renderCard({ dueDate: null });

    expect(markup).not.toMatch(/Due today|Due tomorrow|Due in|Overdue/);
    // The due label is the only upper-cased text a card holds.
    expect(markup).not.toMatch(/uppercase/);
  });
});
