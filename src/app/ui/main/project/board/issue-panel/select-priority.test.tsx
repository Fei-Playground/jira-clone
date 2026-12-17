// @vitest-environment node
import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SelectPriority } from "./select-priority";

const elementLabeled = (markup: string, label: string): string => {
  const element = markup.match(
    new RegExp(`<[a-z]+[^>]*aria-label="${label}"[^>]*>`)
  )?.[0];
  if (!element) {
    throw new Error(`No element announces "${label}" in: ${markup}`);
  }
  return element;
};

it("shows the issue's priority flag inside the panel's priority select", () => {
  const select = renderToStaticMarkup(<SelectPriority initPriority="medium" />);

  expect(select).toContain('aria-label="Open priority select"');
  expect(elementLabeled(select, "Priority: Medium")).toContain('role="img"');
});
