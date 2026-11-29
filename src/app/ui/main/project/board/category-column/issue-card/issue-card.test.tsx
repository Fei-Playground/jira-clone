// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { describe, expect, it } from "vitest";
import { Issue, todoIssuesMock1 } from "@domain/issue";
import { commentMock1, commentMock2 } from "@domain/comment";
import { IssueCard, IssueCardContent } from "./issue-card";

const renderCard = (issue: Issue): string =>
  renderToStaticMarkup(
    <MemoryRouter>
      <DndProvider backend={HTML5Backend}>
        <IssueCard
          issue={issue}
          categoryId="cat-1"
          isSubmitting={false}
          handleDragging={() => undefined}
        />
      </DndProvider>
    </MemoryRouter>
  );

const baseIssue: Issue = { ...todoIssuesMock1[0], comments: [] };

describe("IssueCard comment badge", () => {
  it("hides the badge when the card has no comments", () => {
    const html = renderCard({ ...baseIssue, commentCount: 0, comments: [] });
    expect(html).not.toContain('aria-label="0 comments"');
    expect(html).not.toMatch(/\d+ comments?"/);
  });

  it("hides the badge when commentCount is missing and comments is empty", () => {
    const html = renderCard({ ...baseIssue, commentCount: undefined });
    expect(html).not.toMatch(/\d+ comments?"/);
  });

  it("trusts an explicit commentCount of 0 over the comments array", () => {
    const html = renderCard({
      ...baseIssue,
      commentCount: 0,
      comments: [commentMock1],
    });
    expect(html).not.toMatch(/\d+ comments?"/);
  });

  it("renders no badge when IssueCardContent gets no commentCount", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <IssueCardContent
          link="issue/1"
          name="Plain card"
          priorityId={baseIssue.priority.id}
          idPrefix="abc"
          isSubmitting={false}
        />
      </MemoryRouter>
    );
    expect(html).toContain("Plain card");
    expect(html).not.toMatch(/\d+ comments?"/);
  });

  it("shows a singular badge for one comment", () => {
    const html = renderCard({ ...baseIssue, commentCount: 1 });
    expect(html).toContain('aria-label="1 comment"');
  });

  it("shows a plural badge using commentCount over the comments array", () => {
    const html = renderCard({
      ...baseIssue,
      commentCount: 3,
      comments: [commentMock1],
    });
    expect(html).toContain('aria-label="3 comments"');
  });

  it("falls back to comments.length when commentCount is absent", () => {
    const html = renderCard({
      ...baseIssue,
      commentCount: undefined,
      comments: [commentMock1, commentMock2],
    });
    expect(html).toContain('aria-label="2 comments"');
  });

  it("still renders the card name and link without a badge", () => {
    const html = renderCard({ ...baseIssue, commentCount: 0 });
    expect(html).toContain(baseIssue.name);
    expect(html).toContain(`href="/issue/${baseIssue.id}"`);
  });
});
