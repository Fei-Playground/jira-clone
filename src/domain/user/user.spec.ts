import { describe, expect, test } from "vitest";
import { getInitials } from "./user";

describe("getInitials", () => {
  test("uses the first two letters of a single-word name", () => {
    expect(getInitials("Cher")).toBe("CH");
  });

  test("uppercases a lowercase name", () => {
    expect(getInitials("cher")).toBe("CH");
  });

  test("keeps a one-letter name as it is", () => {
    expect(getInitials("X")).toBe("X");
  });

  test("uses the first letter of the first two words", () => {
    expect(getInitials("Ada Lovelace")).toBe("AL");
  });

  test("ignores extra and surrounding spaces", () => {
    expect(getInitials("Ada  Lovelace")).toBe("AL");
    expect(getInitials("  Ada   Lovelace  ")).toBe("AL");
    expect(getInitials("  Cher  ")).toBe("CH");
  });

  test("ignores words after the second one", () => {
    expect(getInitials("Little Green Men")).toBe("LG");
  });

  test("never turns punctuation into a letter", () => {
    expect(getInitials("T-Rex")).toBe("TR");
  });

  test("returns nothing when the name holds no letters", () => {
    expect(getInitials("")).toBe("");
    expect(getInitials("   ")).toBe("");
  });
});
