import { describe, expect, expectTypeOf, it } from "vitest";
import { DEFAULT_SORT, isValidSort, sortDict, sortList, sorts } from "./filter";
import type { SortList } from "./filter";

describe("sorts", () => {
  it("lists the two available sort options", () => {
    expect(sorts).toEqual(["date", "priority"]);
  });
});

describe("DEFAULT_SORT", () => {
  it("is one of the available sorts", () => {
    expect(DEFAULT_SORT).toBe("date");
    expect(sorts).toContain(DEFAULT_SORT);
  });
});

describe("sortDict", () => {
  it("labels every sort", () => {
    expect(sortDict).toEqual({ date: "Date", priority: "Priority" });
  });
});

describe("sortList", () => {
  it("turns the dictionary into id/label items, in the order of the sorts", () => {
    expect(sortList).toEqual([
      { id: "date", label: "Date" },
      { id: "priority", label: "Priority" },
    ]);
    expect(sortList.map((item) => item.id)).toEqual([...sorts]);
  });

  it("takes the label of each item from the dictionary", () => {
    for (const item of sortList) {
      expect(item.label).toBe(sortDict[item.id]);
    }
  });

  it("is typed as a sort list", () => {
    expectTypeOf(sortList).toEqualTypeOf<SortList>();
  });
});

describe("isValidSort", () => {
  it("accepts every sort of the list", () => {
    for (const sort of sorts) {
      expect(isValidSort(sort)).toBe(true);
    }
  });

  it("accepts any letter case", () => {
    expect(isValidSort("Date")).toBe(true);
    expect(isValidSort("PRIORITY")).toBe(true);
    expect(isValidSort("pRiOrItY")).toBe(true);
  });

  it("rejects anything that is not a sort", () => {
    expect(isValidSort("")).toBe(false);
    expect(isValidSort("name")).toBe(false);
    expect(isValidSort("dates")).toBe(false);
    expect(isValidSort(" date ")).toBe(false);
  });

  it("returns false rather than throwing when the parameter is missing", () => {
    // url.searchParams.get() returns string | null, so a validator can be handed a
    // null at runtime.
    const missing = null as unknown as string;

    expect(isValidSort(missing)).toBe(false);
    expect(isValidSort(undefined)).toBe(false);
  });
});
