// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * Resolves the design tokens of app.css per theme (theme block over :root,
 * following var() references) and measures WCAG contrast between text tokens
 * and the surfaces they are drawn on.
 */
const cssPath = fileURLToPath(new URL("./app.css", import.meta.url));

type Tokens = Record<string, string>;

const parseBlocks = (css: string): Record<string, Tokens> => {
  const blocks: Record<string, Tokens> = {};

  for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const selector of selectors.split(",").map((s) => s.trim())) {
      if (!/^(:root|\.[a-z]+)$/.test(selector)) continue;

      const tokens = (blocks[selector] ??= {});
      for (const [, name, value] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
        tokens[name] = value.trim();
      }
    }
  }

  return blocks;
};

const blocks = parseBlocks(readFileSync(cssPath, "utf8"));

const resolve = (theme: string, name: string): string => {
  const value = blocks[theme]?.[name] ?? blocks[":root"][name];
  if (value === undefined) throw new Error(`${name} is not defined`);

  const reference = value.match(/^var\((--[\w-]+)\)$/);
  return reference ? resolve(theme, reference[1]) : value;
};

const luminance = (hex: string): number => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (theme: string, text: string, surface: string): number => {
  const [lighter, darker] = [
    luminance(resolve(theme, text)),
    luminance(resolve(theme, surface)),
  ].sort((a, b) => b - a);

  return (lighter + 0.05) / (darker + 0.05);
};

/** Surfaces body text sits on in every theme. */
const TEXT_SURFACES = [
  "--color-elevation-surface",
  "--color-elevation-surface-sunken",
  "--color-background-input",
  "--color-background-selected",
  "--color-background-accent-grey-subtlest",
];

const AA = 4.5;
const AAA = 7;

describe("theme text contrast", () => {
  it("defines every theme the app can switch to", () => {
    expect(Object.keys(blocks).sort()).toEqual(
      [":root", ".barbie", ".dark", ".lava", ".light", ".lime"].sort()
    );
  });

  describe.each([
    ["font-subtle", "--color-font-subtle"],
    ["font-subtlest", "--color-font-subtlest"],
    ["font-brand", "--color-font-brand"],
    ["link", "--color-link"],
    ["font-warning", "--color-font-warning"],
    ["icon-subtle", "--color-icon-subtle"],
  ])("barbie %s", (_label, token) => {
    it.each(TEXT_SURFACES)(`reaches AA (4.5:1) on %s`, (surface) => {
      expect(contrast(".barbie", token, surface)).toBeGreaterThanOrEqual(AA);
    });
  });

  it.each(TEXT_SURFACES)("light brand text is at least 5.5:1 on %s", (surface) => {
    expect(contrast(".light", "--color-font-brand", surface)).toBeGreaterThanOrEqual(5.5);
  });

  describe.each([".dark", ".lava", ".lime"])("%s grey accent text", (theme) => {
    it.each([
      ...TEXT_SURFACES,
      "--color-elevation-surface-raised",
      "--color-elevation-surface-overlay",
    ])("reaches AAA (7:1) on %s", (surface) => {
      expect(contrast(theme, "--color-font-accent-grey", surface)).toBeGreaterThanOrEqual(AAA);
    });
  });
});
