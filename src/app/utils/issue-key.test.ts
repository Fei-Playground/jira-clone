// @vitest-environment node

import { describe, expect, it } from "vitest";

import { issueKey } from "./issue-key";

describe("issueKey", () => {
  it("upper-cases the project key", () => {
    expect(issueKey("jc", 12)).toBe("JC-12");
  });

  it("trims surrounding whitespace from the project key", () => {
    expect(issueKey(" web ", 3)).toBe("WEB-3");
  });
});
