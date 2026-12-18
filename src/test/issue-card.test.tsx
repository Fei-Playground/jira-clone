import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { IssueCardContent } from "@app/ui/main/project/board/category-column/issue-card";

const LONG_TITLE =
  "HINT: Check network status when navigating to an error page.";

const renderCard = (name: string, idPrefix = "4db55cbf"): string =>
  renderToStaticMarkup(
    <MemoryRouter>
      <IssueCardContent
        link="issue/1"
        name={name}
        priorityId="high"
        idPrefix={idPrefix}
        isSubmitting={false}
      />
    </MemoryRouter>
  );

/** The text of the card's title line, the `<p>` at the top of the card. */
const titleLine = (markup: string): string => {
  const match = markup.match(/<p class="line-clamp-2[^"]*">([\s\S]*?)<\/p>/);
  if (!match) throw new Error(`The card has no title line:\n${markup}`);
  return match[1];
};

/** The key printed in the card's footer, next to the task icon. */
const footerKey = (markup: string): string => {
  const match = markup.match(/<span class="ml-1\.5[^"]*">([^<]*)<\/span>/);
  if (!match) throw new Error(`The card has no footer key:\n${markup}`);
  return match[1];
};

describe("issue card title line", () => {
  it("leads with the issue key and title, and keeps the footer to the bare key", () => {
    const markup = renderCard("Fix the header");

    expect(titleLine(markup)).toBe("4db55cbf · Fix the header");
    expect(footerKey(markup)).toBe("4db55cbf");
  });

  it("cuts a title longer than 40 characters and marks the cut with an ellipsis", () => {
    expect(titleLine(renderCard(LONG_TITLE))).toBe(
      "4db55cbf · HINT: Check network status when navigati…"
    );
  });

  it("leaves a 40 character title whole", () => {
    const title = "a".repeat(40);

    expect(titleLine(renderCard(title))).toBe(`4db55cbf · ${title}`);
  });
});
