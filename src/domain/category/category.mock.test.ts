import { describe, expect, it } from "vitest";
import { categoryTypeDict, categoryTypes } from "./category";
import { categoriesMock1, categoriesMock2 } from "./category.mock";

const categoryMocks = [categoriesMock1, categoriesMock2];

describe("category mocks", () => {
  it("has one column per category type, in board order", () => {
    for (const categories of categoryMocks) {
      expect(categories.map((category) => category.type)).toEqual([...categoryTypes]);
      expect(categories.map((category) => category.order)).toEqual(
        categoryTypes.map((_, index) => index)
      );
      expect(categories.map((category) => category.name)).toEqual(
        categoryTypes.map((type) => categoryTypeDict[type])
      );
    }
  });

  it("gives every column its own id and its own list of issues", () => {
    const ids = categoryMocks.flat().map((category) => category.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const categories of categoryMocks) {
      const issueLists = categories.map((category) => category.issues);
      expect(new Set(issueLists).size).toBe(issueLists.length);
    }
  });

  it("stamps every column with a creation date", () => {
    expect(categoryMocks.flat().every((category) => Boolean(category.createdAt))).toBe(true);
  });
});
