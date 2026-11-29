// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
  DEFAULT_SORT,
  getBoardUrl,
  getSortFromSearchParams,
  getSortOrDefault,
  withSortParam,
} from "./filter";

const params = (query: string) => new URLSearchParams(query);

describe("sorting: getSortFromSearchParams", () => {
  it("reads a valid sort", () => {
    expect(getSortFromSearchParams(params("sortBy=priority"))).toBe("priority");
    expect(getSortFromSearchParams(params("sortBy=date"))).toBe("date");
  });

  it.each(["", "sortBy=", "sortBy=name", "sortBy=PRIORITY", "other=priority"])(
    "returns null for %j",
    (query) => {
      expect(getSortFromSearchParams(params(query))).toBeNull();
    }
  );
});

describe("sorting: getSortOrDefault", () => {
  it("returns the sort in the url", () => {
    expect(getSortOrDefault(params("sortBy=priority"))).toBe("priority");
  });

  it("falls back to the default for a missing or invalid sort", () => {
    expect(getSortOrDefault(params(""))).toBe(DEFAULT_SORT);
    expect(getSortOrDefault(params("sortBy=nope"))).toBe(DEFAULT_SORT);
  });
});

describe("sorting: withSortParam", () => {
  it("leaves the path alone without a sort", () => {
    expect(withSortParam("issue/1", null)).toBe("issue/1");
  });

  it("starts the query with ? on a path without one", () => {
    expect(withSortParam("issue/1", "priority")).toBe("issue/1?sortBy=priority");
  });

  it("appends with & when the path already has a query", () => {
    expect(withSortParam("issue/new?category=TODO", "date")).toBe(
      "issue/new?category=TODO&sortBy=date"
    );
  });
});

describe("filters: getBoardUrl", () => {
  it("keeps a valid sort", () => {
    expect(getBoardUrl("p1", params("sortBy=priority"))).toBe("/projects/p1/board?sortBy=priority");
  });

  it("drops a missing or invalid sort", () => {
    expect(getBoardUrl("p1", params(""))).toBe("/projects/p1/board");
    expect(getBoardUrl("p1", params("sortBy=bad"))).toBe("/projects/p1/board");
  });

  it("ignores other query params", () => {
    expect(getBoardUrl("p1", params("category=TODO"))).toBe("/projects/p1/board");
  });
});
