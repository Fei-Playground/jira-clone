import { describe, expect, expectTypeOf, it } from "vitest";
import {
  doneIssuesMock1,
  doneIssuesMock2,
  inProgressIssuesMock1,
  inProgressIssuesMock2,
  todoIssuesMock1,
  todoIssuesMock2,
} from "@domain/issue";
import { categoriesMock1, categoriesMock2 } from "./category.mock";
import { categoryTypeDict, categoryTypes } from "./category";
import type { Category } from "./category";

describe("categoriesMock1", () => {
  it("has one category per type, in board order", () => {
    expect(categoriesMock1.map((category) => category.type)).toEqual([...categoryTypes]);
    expect(categoriesMock1.map((category) => category.order)).toEqual([0, 1, 2]);
    expect(categoriesMock1.map((category) => category.name)).toEqual(
      categoryTypes.map((type) => categoryTypeDict[type])
    );
  });

  it("carries the issues of the first project", () => {
    expect(categoriesMock1[0].issues).toBe(todoIssuesMock1);
    expect(categoriesMock1[1].issues).toBe(inProgressIssuesMock1);
    expect(categoriesMock1[2].issues).toBe(doneIssuesMock1);
  });

  it("is typed as a list of categories", () => {
    expectTypeOf(categoriesMock1).toEqualTypeOf<Category[]>();
  });
});

describe("categoriesMock2", () => {
  it("has one category per type, in board order", () => {
    expect(categoriesMock2.map((category) => category.type)).toEqual([...categoryTypes]);
    expect(categoriesMock2.map((category) => category.order)).toEqual([0, 1, 2]);
  });

  it("carries the issues of the second project", () => {
    expect(categoriesMock2[0].issues).toBe(todoIssuesMock2);
    expect(categoriesMock2[1].issues).toBe(inProgressIssuesMock2);
    expect(categoriesMock2[2].issues).toBe(doneIssuesMock2);
  });
});

describe("category mocks", () => {
  it("gives every category a unique id and both timestamps", () => {
    const categories = [...categoriesMock1, ...categoriesMock2];
    const ids = categories.map((category) => category.id);

    expect(new Set(ids).size).toBe(ids.length);

    for (const category of categories) {
      expect(category.createdAt).toBeGreaterThan(0);
      expect(category.updatedAt).toBeGreaterThan(0);
    }
  });
});
