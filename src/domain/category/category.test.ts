import { describe, expect, it } from "vitest";
import { categoryTypeDict, categoryTypes } from "./category";

describe("categoryTypes", () => {
  it("lists the three board columns in order", () => {
    expect(categoryTypes).toEqual(["TODO", "IN_PROGRESS", "DONE"]);
  });
});

describe("categoryTypeDict", () => {
  it("labels every category type and nothing else", () => {
    expect(Object.keys(categoryTypeDict).sort()).toEqual([...categoryTypes].sort());
    expect(categoryTypes.every((type) => categoryTypeDict[type].length > 0)).toBe(true);
  });
});
