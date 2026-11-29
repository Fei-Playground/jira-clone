import { describe, expect, expectTypeOf, it } from "vitest";
import { categoryTypeDict, categoryTypes } from "./category";
import type { Category, CategoryType } from "./category";

describe("categoryTypes", () => {
  it("lists the three board columns in the order they are shown", () => {
    expect(categoryTypes).toEqual(["TODO", "IN_PROGRESS", "DONE"]);
  });
});

describe("categoryTypeDict", () => {
  it("labels every category type", () => {
    expect(categoryTypeDict).toEqual({
      TODO: "To do",
      IN_PROGRESS: "In progress",
      DONE: "Done",
    });
  });

  it("covers every type, with a label that is not empty", () => {
    expect(Object.keys(categoryTypeDict)).toEqual([...categoryTypes]);

    for (const type of categoryTypes) {
      expect(categoryTypeDict[type].trim()).not.toBe("");
    }
  });
});

describe("Category", () => {
  it("carries the id, type, name, issues and order of a board column", () => {
    const category: Category = {
      id: "1e8877a7-91dc-46de-bce0-f077ad922fc8",
      type: "TODO",
      name: "To do",
      issues: [],
      order: 0,
    };

    expect(category.order).toBe(0);
    expect(category.issues).toEqual([]);
    expectTypeOf(category.type).toEqualTypeOf<CategoryType>();
    expectTypeOf(category.createdAt).toEqualTypeOf<number | undefined>();
    expectTypeOf(category.updatedAt).toEqualTypeOf<number | undefined>();
  });
});
