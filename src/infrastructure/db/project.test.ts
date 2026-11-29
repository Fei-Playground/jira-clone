// @vitest-environment node
import { describe, expect, it } from "vitest";
import { db } from "./db.server";
import { getIssue } from "./issue";
import { getProject } from "./project";

describe("comment counts", () => {
  it("counts the comments of every issue without loading them", async () => {
    const project = await getProject("jira-clone");
    if (!project) {
      throw new Error("the seeded project jira-clone is missing");
    }

    const commentsPerIssue = new Map(
      (
        await db.issue.findMany({
          select: { id: true, comments: { select: { id: true } } },
        })
      ).map((issue) => [issue.id, issue.comments.length])
    );

    const issues = project.categories.flatMap((category) => category.issues);
    expect(issues.length).toBeGreaterThan(0);
    expect(issues.some((issue) => issue.commentCount > 0)).toBe(true);

    for (const issue of issues) {
      // The board does not load the comments themselves, only their count
      expect(issue.comments).toEqual([]);
      expect(issue.commentCount).toBe(commentsPerIssue.get(issue.id));
    }

    // The issue panel reaches the same record with its comments loaded
    for (const issue of issues.filter((issue) => issue.commentCount > 0)) {
      const panelIssue = await getIssue(issue.id);
      if (!panelIssue) {
        throw new Error(`the seeded issue ${issue.id} is missing`);
      }

      expect(panelIssue.comments).toHaveLength(issue.commentCount);
      expect(panelIssue.commentCount).toBe(issue.commentCount);
    }
  });
});
