// @vitest-environment node
import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { PanelHeaderIssue } from "./panel-header-issue";

const elementLabeled = (markup: string, label: string): string => {
  const element = markup.match(
    new RegExp(`<[a-z]+[^>]*aria-label="${label}"[^>]*>`)
  )?.[0];
  if (!element) {
    throw new Error(`No element announces "${label}" in: ${markup}`);
  }
  return element;
};

it("names the issue type icon in the issue panel header", () => {
  const header = renderToStaticMarkup(
    <MemoryRouter>
      <PanelHeaderIssue id="JIRA-1" />
    </MemoryRouter>
  );

  expect(header).toContain("JIRA-1");
  expect(elementLabeled(header, "Issue type: Task")).toContain('role="img"');
  expect(header).toContain('aria-label="Close issue panel"');
});
