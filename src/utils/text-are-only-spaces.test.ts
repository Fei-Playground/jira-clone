// @vitest-environment node
import { describe, expect, it } from "vitest";
import { textAreOnlySpaces } from "./text-are-only-spaces";

describe("textAreOnlySpaces", () => {
  it("reports a run of plain spaces", () => {
    expect(textAreOnlySpaces(" ")).toBe(true);
    expect(textAreOnlySpaces("   ")).toBe(true);
  });

  it("reports whitespace characters other than the space", () => {
    expect(textAreOnlySpaces("\t")).toBe(true);
    expect(textAreOnlySpaces("\n")).toBe(true);
    expect(textAreOnlySpaces("\r\n")).toBe(true);
    expect(textAreOnlySpaces("\f")).toBe(true);
    expect(textAreOnlySpaces("\v")).toBe(true);
  });

  it("reports a run that mixes kinds of whitespace", () => {
    expect(textAreOnlySpaces(" \t")).toBe(true);
    expect(textAreOnlySpaces("\n  \t")).toBe(true);
  });

  it("does not report the empty string, which callers guard themselves", () => {
    expect(textAreOnlySpaces("")).toBe(false);
  });

  it("does not report text that has a visible character", () => {
    expect(textAreOnlySpaces("hello")).toBe(false);
    expect(textAreOnlySpaces(" hello ")).toBe(false);
    expect(textAreOnlySpaces("\thello")).toBe(false);
    expect(textAreOnlySpaces("hello\n")).toBe(false);
    expect(textAreOnlySpaces("a b")).toBe(false);
  });
});
