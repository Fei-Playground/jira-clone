import { describe, expect, it } from "vitest";
import { formatIssueKey } from "@app/ui/main/project/board/category-column/issue-card";

describe("formatIssueKey", () => {
  it("joins the issue key and the title with a middle dot", () => {
    expect(formatIssueKey("4db55cbf", "Fix the header")).toBe(
      "4db55cbf · Fix the header"
    );
  });

  it("keeps a title of exactly 40 characters whole", () => {
    const title = "a".repeat(40);

    expect(formatIssueKey("KEY", title)).toBe(`KEY · ${title}`);
  });

  it("cuts a longer title to 40 characters and adds an ellipsis", () => {
    expect(formatIssueKey("KEY", "a".repeat(45))).toBe(
      `KEY · ${"a".repeat(40)}…`
    );
  });

  it("shows the first 40 characters of a real issue title", () => {
    expect(
      formatIssueKey(
        "4db55cbf",
        "HINT: Check network status when navigating to an error page."
      )
    ).toBe("4db55cbf · HINT: Check network status when navigati…");
  });
});
