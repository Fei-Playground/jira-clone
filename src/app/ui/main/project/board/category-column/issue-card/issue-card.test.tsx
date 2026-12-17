// @vitest-environment node
// Renders the card the board shows for every issue: the priority flag and the
// issue type icon a person reads there must both be named.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { PriorityId } from "@domain/priority";
import { IssueCardContent } from "./issue-card";

const renderCard = (priorityId: PriorityId): string =>
  renderToStaticMarkup(
    <MemoryRouter>
      <IssueCardContent
        link="issue/1"
        name="Fix login bug"
        priorityId={priorityId}
        idPrefix="JIRA"
        isSubmitting={false}
      />
    </MemoryRouter>
  );

const elementLabeled = (markup: string, label: string): string => {
  const element = markup.match(
    new RegExp(`<[a-z]+[^>]*aria-label="${label}"[^>]*>`)
  )?.[0];
  if (!element) {
    throw new Error(`No element announces "${label}" in: ${markup}`);
  }
  return element;
};

describe("IssueCardContent flags", () => {
  it("names the priority flag and the issue type icon on a board card", () => {
    const card = renderCard("high");

    expect(card).toContain("Fix login bug");
    expect(elementLabeled(card, "Priority: High")).toContain('role="img"');
    expect(elementLabeled(card, "Issue type: Task")).toContain('role="img"');
  });

  it("takes the card's priority name from the issue it shows", () => {
    const card = renderCard("low");

    expect(elementLabeled(card, "Priority: Low")).toContain('role="img"');
    expect(card).not.toContain('aria-label="Priority: High"');
  });
});
