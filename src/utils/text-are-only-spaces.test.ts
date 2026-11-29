import { describe, expect, it } from "vitest";
import { textAreOnlySpaces } from "./text-are-only-spaces";

describe("textAreOnlySpaces", () => {
  it("is true when the text is one or more spaces", () => {
    expect(textAreOnlySpaces(" ")).toBe(true);
    expect(textAreOnlySpaces("    ")).toBe(true);
  });

  it("is false for an empty string, which callers check separately", () => {
    expect(textAreOnlySpaces("")).toBe(false);
  });

  it("is false as soon as the text holds a visible character", () => {
    expect(textAreOnlySpaces("issue")).toBe(false);
    expect(textAreOnlySpaces(" issue")).toBe(false);
    expect(textAreOnlySpaces("issue ")).toBe(false);
    expect(textAreOnlySpaces("a b")).toBe(false);
  });

  it("is false for whitespace that is not a plain space", () => {
    expect(textAreOnlySpaces("\t")).toBe(false);
    expect(textAreOnlySpaces("\n")).toBe(false);
    expect(textAreOnlySpaces(" \n")).toBe(false);
    expect(textAreOnlySpaces("\u00a0")).toBe(false);
  });
});
