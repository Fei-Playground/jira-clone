// @vitest-environment node
import { describe, expect, it } from "vitest";
import { DEFAULT_SORT, isValidSort, sortDict, sorts } from "./filter";

describe("filters: isValidSort", () => {
  it.each(sorts)("accepts the known sort %s", (sort) => {
    expect(isValidSort(sort)).toBe(true);
  });

  it.each(["", "Date", "PRIORITY", "name", "date ", "undefined", "null"])(
    "rejects the unknown sort %j",
    (sort) => {
      expect(isValidSort(sort)).toBe(false);
    }
  );

  it("narrows the type so it can be used as a Sort", () => {
    const value: string = "priority";
    if (isValidSort(value)) {
      expect(sortDict[value]).toBe("Priority");
    } else {
      throw new Error("expected 'priority' to be a valid sort");
    }
  });
});

describe("filters: defaults", () => {
  it("uses a valid sort as the default", () => {
    expect(isValidSort(DEFAULT_SORT)).toBe(true);
  });

  it("defaults to sorting by date", () => {
    expect(DEFAULT_SORT).toBe("date");
  });
});
