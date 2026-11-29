import { describe, expect, it } from "vitest";
import { DEFAULT_SORT, isValidSort, sortDict, sortList, sorts } from "./filter";

describe("sort options", () => {
  it("offers the sorts the board can order issues by", () => {
    expect(sorts).toEqual(["date", "priority"]);
  });

  it("defaults to sorting by date", () => {
    expect(DEFAULT_SORT).toBe("date");
    expect(isValidSort(DEFAULT_SORT)).toBe(true);
  });

  it("labels every sort", () => {
    expect(sortDict).toEqual({ date: "Date", priority: "Priority" });
  });

  it("builds the select list from the sort dictionary", () => {
    expect(sortList).toEqual([
      { id: "date", label: "Date" },
      { id: "priority", label: "Priority" },
    ]);
  });

  it("keeps the select list in step with the accepted sorts", () => {
    expect(sortList.map((item) => item.id)).toEqual([...sorts]);
  });
});

describe("isValidSort", () => {
  it("accepts every declared sort", () => {
    for (const sort of sorts) {
      expect(isValidSort(sort)).toBe(true);
    }
  });

  it.each(["Date", "PRIORITY", "createdAt", "0", "date "])("rejects %s", (value) => {
    expect(isValidSort(value)).toBe(false);
  });

  it("rejects an empty value", () => {
    expect(isValidSort("")).toBe(false);
  });

  it("rejects the missing sortBy query parameter", () => {
    // `searchParams.get("sortBy")` returns null when the parameter is absent.
    expect(isValidSort(null as unknown as string)).toBe(false);
  });
});
