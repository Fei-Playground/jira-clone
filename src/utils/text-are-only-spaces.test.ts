import { describe, expect, it } from "vitest";
import { textAreOnlySpaces } from "./text-are-only-spaces";

describe("textAreOnlySpaces", () => {
  it("accepts one or more spaces", () => {
    expect(textAreOnlySpaces(" ")).toBe(true);
    expect(textAreOnlySpaces("     ")).toBe(true);
  });

  it("rejects an empty string", () => {
    expect(textAreOnlySpaces("")).toBe(false);
  });

  it("rejects anything that is not made of plain spaces", () => {
    expect(textAreOnlySpaces("Add dark mode")).toBe(false);
    expect(textAreOnlySpaces(" Add dark mode ")).toBe(false);
    expect(textAreOnlySpaces("\t")).toBe(false);
    expect(textAreOnlySpaces("\n")).toBe(false);
    expect(textAreOnlySpaces(" \n")).toBe(false);
  });
});
