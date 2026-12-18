// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { Issue } from "@domain/issue";
import { priorityLow } from "@domain/priority";
import { userMock1 } from "@domain/user";
import { IssueCard } from "@app/ui/main/project/board/category-column/issue-card";

// The card is dragged around the board; the label under test does not need a
// drag-and-drop backend, which needs a browser.
vi.mock("react-dnd", () => ({
  useDrag: () => [{ isDragging: false }, null],
}));

// A fixed "now" so the day counts are known: 2026-12-18, mid afternoon.
const TODAY = Date.UTC(2026, 11, 18, 15, 30);
const dayFromToday = (days: number): number => Date.UTC(2026, 11, 18 + days);

const issue = (dueDate?: number): Issue => ({
  id: "23717058-379a-447a-a215-e425a124154f",
  name: "Wire the board",
  description: "",
  reporter: userMock1,
  asignee: userMock1,
  comments: [],
  priority: priorityLow,
  dueDate,
  createdAt: Date.UTC(2026, 0, 18),
  updatedAt: Date.UTC(2026, 0, 18),
});

const renderCard = (dueDate?: number): string =>
  renderToStaticMarkup(
    <MemoryRouter>
      <IssueCard
        issue={issue(dueDate)}
        categoryId="category-todo"
        isSubmitting={false}
        handleDragging={() => {}}
      />
    </MemoryRouter>
  );

/** The class list of the due-date label element, or undefined when the card has none. */
const dueDateLabelClass = (markup: string): string | undefined => {
  const match =
    /<span class="([^"]*)">(Overdue|Due today|Due tomorrow|Due in \d+ days)<\/span>/.exec(
      markup
    );

  return match?.[1];
};

describe("the due date label on a board card", () => {
  beforeEach(() => {
    vi.spyOn(Date, "now").mockReturnValue(TODAY);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("says Overdue for an issue whose due date has passed", () => {
    const markup = renderCard(dayFromToday(-1));

    expect(markup).toContain(">Overdue<");
    expect(dueDateLabelClass(markup)).toContain("text-font-danger");
  });

  it("says Due today for an issue due today", () => {
    const markup = renderCard(dayFromToday(0));

    expect(markup).toContain(">Due today<");
    expect(dueDateLabelClass(markup)).toContain("text-font-warning");
  });

  it("says Due tomorrow for an issue due tomorrow", () => {
    const markup = renderCard(dayFromToday(1));

    expect(markup).toContain(">Due tomorrow<");
    expect(dueDateLabelClass(markup)).toContain("text-font-subtlest");
  });

  it("counts the days for an issue due later", () => {
    expect(renderCard(dayFromToday(4))).toContain(">Due in 4 days<");
    expect(renderCard(dayFromToday(12))).toContain(">Due in 12 days<");
  });

  it("keeps the upcoming label as quiet metadata", () => {
    const markup = renderCard(dayFromToday(4));

    expect(dueDateLabelClass(markup)).toContain("text-font-subtlest");
  });

  it("shows the issue name and id as before when it has no due date", () => {
    const markup = renderCard(undefined);

    expect(markup).toContain("Wire the board");
    expect(markup).toContain("23717058");
    expect(markup).not.toMatch(/Overdue|Due today|Due tomorrow|Due in/);
    expect(dueDateLabelClass(markup)).toBeUndefined();
  });

  it("gives each card on the board its own label", () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter>
        <ul>
          <li>
            <IssueCard
              issue={{ ...issue(dayFromToday(-2)), name: "Late one" }}
              categoryId="category-todo"
              isSubmitting={false}
              handleDragging={() => {}}
            />
          </li>
          <li>
            <IssueCard
              issue={{ ...issue(dayFromToday(3)), name: "Later one" }}
              categoryId="category-todo"
              isSubmitting={false}
              handleDragging={() => {}}
            />
          </li>
        </ul>
      </MemoryRouter>
    );

    expect(markup).toContain(">Overdue<");
    expect(markup).toContain(">Due in 3 days<");
  });
});
