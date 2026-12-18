// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DueDate } from "@app/ui/main/project/board/issue-panel/due-date";

/** The rendered date input, read from its markup. */
const renderField = (initDueDate?: number): string =>
  renderToStaticMarkup(<DueDate initDueDate={initDueDate} />);

const attribute = (markup: string, name: string): string | undefined =>
  new RegExp(`\\b${name}="([^"]*)"`).exec(markup)?.[1];

describe("the due date field in the issue panel", () => {
  it("shows the issue's stored due date", () => {
    const markup = renderField(Date.UTC(2026, 11, 22));

    expect(attribute(markup, "type")).toBe("date");
    expect(attribute(markup, "value")).toBe("2026-12-22");
  });

  it("pads a single-digit month and day as the date field wants them", () => {
    const markup = renderField(Date.UTC(2026, 0, 5));

    expect(attribute(markup, "value")).toBe("2026-01-05");
  });

  it("leaves the field empty for an issue with no due date", () => {
    const markup = renderField(undefined);

    expect(attribute(markup, "value")).toBe("");
  });

  it("posts the chosen date under the name the issue actions read", () => {
    const markup = renderField(Date.UTC(2026, 11, 22));

    expect(attribute(markup, "name")).toBe("dueDate");
    expect(attribute(markup, "aria-label")).toBe("Issue due date");
  });
});
