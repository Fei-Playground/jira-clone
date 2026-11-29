import { describe, expect, it } from "vitest";
import { DEFAULT_SORT, isValidSort, sortDict, sortList, sorts } from "./filter";

describe("sorts", () => {
  it("lists the sort options the board offers", () => {
    expect(sorts).toEqual(["date", "priority"]);
  });

  it("defaults to one of them", () => {
    expect(sorts.includes(DEFAULT_SORT)).toBe(true);
  });
});

describe("sortDict", () => {
  it("labels every sort and nothing else", () => {
    expect(Object.keys(sortDict).sort()).toEqual([...sorts].sort());
    expect(sorts.every((sort) => sortDict[sort].length > 0)).toBe(true);
  });
});

describe("sortList", () => {
  it("derives one selectable item per sort, in order", () => {
    expect(sortList).toEqual([
      { id: "date", label: "Date" },
      { id: "priority", label: "Priority" },
    ]);
  });
});

describe("isValidSort", () => {
  it("accepts every known sort", () => {
    expect(sorts.every((sort) => isValidSort(sort))).toBe(true);
  });

  it("accepts any letter case", () => {
    expect(isValidSort("Date")).toBe(true);
    expect(isValidSort("PRIORITY")).toBe(true);
    expect(isValidSort("pRiOrItY")).toBe(true);
  });

  it("rejects a missing value", () => {
    expect(isValidSort(null)).toBe(false);
    expect(isValidSort(undefined)).toBe(false);
  });

  it("rejects anything that is not a sort", () => {
    expect(isValidSort("name")).toBe(false);
    expect(isValidSort("")).toBe(false);
    expect(isValidSort("dates")).toBe(false);
    expect(isValidSort("date ")).toBe(false);
    expect(isValidSort(" date")).toBe(false);
  });
});
