import { describe, expect, it } from "vitest";
import { doneIssuesMock1, todoIssuesMock1 } from "@domain/issue";
import {
  DEFAULT_SORT,
  filterIssuesBySearch,
  getSortFromParams,
  getSortOrDefault,
  isValidSort,
  SORT_PARAM,
  sortDict,
  sortList,
  sorts,
  withSortParam,
} from "./filter";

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

describe("getSortFromParams", () => {
  it("reads the sort the board was opened with", () => {
    const params = new URLSearchParams("sortBy=priority");

    expect(getSortFromParams(params)).toBe("priority");
  });

  it("returns null when the board has no sort in its URL", () => {
    expect(getSortFromParams(new URLSearchParams())).toBeNull();
  });

  it.each(["sortBy=Date", "sortBy=", "sortBy=createdAt", "category=TODO"])(
    "returns null for %s",
    (query) => {
      expect(getSortFromParams(new URLSearchParams(query))).toBeNull();
    }
  );

  it("ignores the other query parameters around it", () => {
    const params = new URLSearchParams("category=TODO&sortBy=priority");

    expect(getSortFromParams(params)).toBe("priority");
  });
});

describe("getSortOrDefault", () => {
  it("keeps a valid sort", () => {
    expect(getSortOrDefault(new URLSearchParams("sortBy=priority"))).toBe("priority");
  });

  it.each(["", "sortBy=Date", "sortBy=nonsense"])(
    "falls back to the default sort for %s",
    (query) => {
      expect(getSortOrDefault(new URLSearchParams(query))).toBe(DEFAULT_SORT);
    }
  );
});

describe("withSortParam", () => {
  it("adds the sort to a path without a query", () => {
    expect(withSortParam("/projects/jira-clone/board", "date")).toBe(
      "/projects/jira-clone/board?sortBy=date"
    );
  });

  it("keeps a query already on the path", () => {
    expect(withSortParam("issue/new?category=TODO", "priority")).toBe(
      "issue/new?category=TODO&sortBy=priority"
    );
  });

  it("leaves the path alone when there is no sort", () => {
    expect(withSortParam("/projects/jira-clone/board", null)).toBe("/projects/jira-clone/board");
  });

  it("names the parameter the rest of the board reads", () => {
    expect(withSortParam("board", "date")).toContain(SORT_PARAM);
  });
});

describe("filterIssuesBySearch", () => {
  it("keeps every issue while the search box is empty", () => {
    expect(filterIssuesBySearch(doneIssuesMock1, "")).toEqual(doneIssuesMock1);
  });

  it("matches part of an issue name, whatever its case", () => {
    const filtered = filterIssuesBySearch(doneIssuesMock1, "url");

    expect(filtered).toHaveLength(1);
    expect(filtered[0].name).toContain("Check the URL");
  });

  it("matches anywhere in the name, not just the start", () => {
    const filtered = filterIssuesBySearch(doneIssuesMock1, "key combinations");

    expect(filtered).toHaveLength(1);
    expect(filtered[0].name).toContain("key combinations");
  });

  it("returns nothing when no issue matches", () => {
    expect(filterIssuesBySearch(doneIssuesMock1, "dark mode")).toEqual([]);
  });

  it("only searches the issues it was given", () => {
    expect(filterIssuesBySearch(todoIssuesMock1, "key combinations")).toEqual([]);
  });

  it("leaves the given list untouched", () => {
    const issues = [...doneIssuesMock1];

    filterIssuesBySearch(issues, "url");

    expect(issues).toEqual(doneIssuesMock1);
  });
});
