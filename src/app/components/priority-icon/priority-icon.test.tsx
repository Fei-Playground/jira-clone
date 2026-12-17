// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { PriorityId } from "@domain/priority";
import { PriorityIcon } from "./priority-icon";

/**
 * The board issue card (`issue-card.tsx`) and the issue panel's priority select
 * (`select-priority.tsx`) both render this flag with a priority id and read it
 * through the accessibility tree, so these tests assert on the real markup the
 * component renders: the role and accessible name a screen reader is handed,
 * not on how the component is spelled.
 *
 * The repo's vitest config points at jsdom, which is not installed, so the
 * markup is rendered on the server (`renderToStaticMarkup`) in the node
 * environment instead of mounting into a DOM.
 */

// Anchored on whitespace so `width` does not match inside `stroke-width`.
const attribute = (markup: string, name: string): string | undefined =>
  new RegExp(`\\s${name}="([^"]*)"`).exec(markup)?.[1];

interface RenderedFlag {
  role: string | undefined;
  accessibleName: string | undefined;
  accentClasses: string[];
  iconHidden: boolean;
  iconSize: string | undefined;
}

// The colour a card's flag already carried before it was named.
const accentClasses = (className: string | undefined): string[] =>
  (className ?? "").split(" ").filter((c) => c.startsWith("text-icon-accent-"));

const renderFlag = (
  priority: PriorityId | string,
  size?: number
): RenderedFlag => {
  const markup = renderToStaticMarkup(
    <PriorityIcon priority={priority} size={size} />
  );
  // react-icons renders a single <svg>; the aria-hidden it is given decides
  // whether the decorative glyph is announced next to the span's name.
  const icon = /<svg[^>]*>/.exec(markup)?.[0] ?? "";

  return {
    role: attribute(markup, "role"),
    accessibleName: attribute(markup, "aria-label"),
    accentClasses: accentClasses(attribute(markup, "class")),
    iconHidden: attribute(icon, "aria-hidden") === "true",
    iconSize: attribute(icon, "width"),
  };
};

describe("PriorityIcon", () => {
  test('names the low priority flag "Priority: Low"', () => {
    const flag = renderFlag("low");

    expect(flag.role).toBe("img");
    expect(flag.accessibleName).toBe("Priority: Low");
    expect(flag.accentClasses).toEqual(["text-icon-accent-green"]);
  });

  test('names the medium priority flag "Priority: Medium"', () => {
    const flag = renderFlag("medium");

    expect(flag.role).toBe("img");
    expect(flag.accessibleName).toBe("Priority: Medium");
    expect(flag.accentClasses).toEqual(["text-icon-accent-yellow"]);
  });

  test('names the high priority flag "Priority: High"', () => {
    const flag = renderFlag("high");

    expect(flag.role).toBe("img");
    expect(flag.accessibleName).toBe("Priority: High");
    expect(flag.accentClasses).toEqual(["text-icon-accent-red"]);
  });

  test('falls back to "Priority: None" for a priority it does not know', () => {
    const flag = renderFlag("urgent");

    expect(flag.role).toBe("img");
    expect(flag.accessibleName).toBe("Priority: None");
    expect(flag.accentClasses).toEqual([]);
  });

  test("hides the glyph so the flag is announced once", () => {
    const flag = renderFlag("high");

    expect(flag.accessibleName).toBe("Priority: High");
    expect(flag.iconHidden).toBe(true);
  });

  test("keeps the glyph at the size its caller passes", () => {
    expect(renderFlag("low").iconSize).toBe("18");
    expect(renderFlag("low", 24).iconSize).toBe("24");
  });
});
