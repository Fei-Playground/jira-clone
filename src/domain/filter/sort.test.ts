// @vitest-environment node
import { describe, expect, it } from "vitest";
import { sortDict, sortList, sorts } from "./filter";

describe("sorting: sort options", () => {
  it("offers date and priority, in that order", () => {
    expect([...sorts]).toEqual(["date", "priority"]);
  });

  it("has a label for every sort", () => {
    for (const sort of sorts) {
      expect(sortDict[sort]).toBeTruthy();
    }
    expect(Object.keys(sortDict).sort()).toEqual([...sorts].sort());
  });
});

describe("sorting: sortList", () => {
  it("builds one item per sort with its id and label", () => {
    expect(sortList).toEqual([
      { id: "date", label: "Date" },
      { id: "priority", label: "Priority" },
    ]);
  });

  it("keeps the same length and ids as the sorts", () => {
    expect(sortList).toHaveLength(sorts.length);
    expect(sortList.map((item) => item.id)).toEqual([...sorts]);
  });

  it("labels match the dictionary", () => {
    for (const item of sortList) {
      expect(item.label).toBe(sortDict[item.id]);
    }
  });
});
