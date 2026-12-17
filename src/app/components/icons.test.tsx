// @vitest-environment node

import { createMemoryRouter, RouterProvider } from "react-router";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { IssueCardContent } from "@app/ui/main/project/board/category-column/issue-card";
import { PanelHeaderIssue } from "@app/ui/main/project/board/issue-panel/panel-header-issue";
import { IssueId } from "@domain/issue";
import { TaskIcon } from "./icons";

const ISSUE_TYPE_ACCESSIBLE_NAME = "Issue type: Task";

const openingTagOf = (markup: string, tagName: string): string => {
  const openingTag = markup.match(new RegExp(`<${tagName}\\s[^>]*>`))?.[0];
  if (openingTag === undefined) {
    throw new Error(
      `No <${tagName}> element in the rendered markup: ${markup}`
    );
  }
  return openingTag;
};

const attributeIn = (tagMarkup: string, name: string): string | null => {
  const attribute = tagMarkup.match(new RegExp(`\\s${name}="([^"]*)"`));
  return attribute === null ? null : attribute[1];
};

const accessibleNamesIn = (markup: string): string[] =>
  Array.from(markup.matchAll(/<[a-z]+\s[^>]*role="img"[^>]*>/g))
    .map(([tagMarkup]) => attributeIn(tagMarkup, "aria-label"))
    .filter((name): name is string => name !== null);

const renderInsideRouter = (element: JSX.Element): string => {
  const router = createMemoryRouter([{ path: "/", element }], {
    initialEntries: ["/"],
  });
  return renderToStaticMarkup(<RouterProvider router={router} />);
};

describe("task icon", () => {
  it("names the issue type as an image with the issue type label", () => {
    const icon = openingTagOf(renderToStaticMarkup(<TaskIcon />), "span");

    expect(attributeIn(icon, "role")).toBe("img");
    expect(attributeIn(icon, "aria-label")).toBe(ISSUE_TYPE_ACCESSIBLE_NAME);
  });

  it("keeps the check-square glyph out of the accessible name", () => {
    const glyph = openingTagOf(renderToStaticMarkup(<TaskIcon />), "svg");

    expect(attributeIn(glyph, "aria-hidden")).toBe("true");
    expect(attributeIn(glyph, "aria-label")).toBeNull();
  });
});

describe("issue type icon on the board", () => {
  it("names the issue type icon on the issue card", () => {
    const card = renderInsideRouter(
      <IssueCardContent
        link="issue/BOARD-1"
        name="Issue name"
        priorityId="high"
        idPrefix="BOARD"
        isSubmitting={false}
      />
    );

    expect(accessibleNamesIn(card)).toContain(ISSUE_TYPE_ACCESSIBLE_NAME);
  });

  it("names the issue type icon in the issue panel header", () => {
    const header = renderInsideRouter(
      <PanelHeaderIssue id={"BOARD-1" as IssueId} />
    );

    expect(accessibleNamesIn(header)).toContain(ISSUE_TYPE_ACCESSIBLE_NAME);
  });
});
