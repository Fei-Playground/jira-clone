// @vitest-environment node
import { describe, expect, it } from "vitest";
import { getIssueSize } from "./getIssueSize";

describe("getIssueSize", () => {
  it.each([
    [1, "S"],
    [2, "S"],
    [3, "M"],
    [5, "M"],
    [6, "M"],
    [7, "M"],
    [8, "L"],
    [13, "L"],
    [100, "L"],
  ])("turns %s story points into the size label %s", (storyPoints, size) => {
    expect(getIssueSize(storyPoints)).toBe(size);
  });

  it("is Unsized when the issue has no story points", () => {
    expect(getIssueSize(undefined)).toBe("Unsized");
    expect(getIssueSize(null)).toBe("Unsized");
    expect(getIssueSize()).toBe("Unsized");
  });

  it("is Unsized for story points that do not reach the smallest size", () => {
    expect(getIssueSize(0)).toBe("Unsized");
    expect(getIssueSize(-3)).toBe("Unsized");
  });
});
