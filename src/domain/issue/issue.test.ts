import { describe, expect, expectTypeOf, it } from "vitest";
import type { CategoryType } from "@domain/category";
import type { Issue, IssueId } from "./issue";

const issue: Issue = {
  id: "4db55cbf-222d-424a-b23b-08e61534c706",
  name: "HINT: Check network status when navigating to an error page.",
  reporter: { id: "1c6855bf-9a0f-4a45-9641-7b7c7855c570", name: "Daniel Serrano" },
  asignee: { id: "1c6855bf-9a0f-4a45-9641-7b7c7855c570", name: "Daniel Serrano" },
  comments: [],
  priority: { id: "medium", name: "Medium", order: 1 },
  createdAt: 1642500000000,
  updatedAt: 1642500000000,
};

describe("Issue", () => {
  it("carries the name, the reporter, the asignee, the comments and the priority", () => {
    expect(issue.name).not.toBe("");
    expect(issue.reporter.name).toBe("Daniel Serrano");
    expect(issue.asignee.name).toBe("Daniel Serrano");
    expect(issue.comments).toEqual([]);
    expect(issue.priority.id).toBe("medium");
  });

  it("leaves the description and the category type optional", () => {
    expect(issue.description).toBeUndefined();
    expect(issue.categoryType).toBeUndefined();

    const categorized: Issue = { ...issue, description: "text", categoryType: "TODO" };

    expect(categorized.description).toBe("text");
    expect(categorized.categoryType).toBe("TODO");
  });

  it("types the id, the optional fields and the timestamps", () => {
    expectTypeOf(issue.id).toEqualTypeOf<IssueId>();
    expectTypeOf(issue.description).toEqualTypeOf<string | undefined>();
    expectTypeOf(issue.categoryType).toEqualTypeOf<CategoryType | undefined>();
    expectTypeOf(issue.createdAt).toEqualTypeOf<number>();
    expectTypeOf(issue.updatedAt).toEqualTypeOf<number>();
  });
});
