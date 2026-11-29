import type { Issue } from "@domain/issue";

export const sorts = ["date", "priority"] as const;
export const DEFAULT_SORT: Sort = "date";

export type Sort = (typeof sorts)[number];
type SortDict = Record<Sort, string>;
type SortItem = {
  id: Sort;
  label: string;
};
export type SortList = SortItem[];

export const sortDict: SortDict = {
  date: "Date",
  priority: "Priority",
};

export const sortList: SortList = (Object.entries(sortDict) as [Sort, string][]).map(
  ([key, value]) => ({
    id: key,
    label: value,
  })
);

export const isValidSort = (sort: string): sort is Sort => sorts.includes(sort as Sort);

// The board keeps the sort in the URL, so every reader of it goes through the
// helpers below instead of parsing the query string on its own.
export const SORT_PARAM = "sortBy";

const parseSort = (sort: string | null | undefined): Sort | null =>
  sort != null && isValidSort(sort) ? sort : null;

export const getSortFromParams = (searchParams: URLSearchParams): Sort | null =>
  parseSort(searchParams.get(SORT_PARAM));

export const getSortOrDefault = (searchParams: URLSearchParams): Sort =>
  getSortFromParams(searchParams) ?? DEFAULT_SORT;

export const withSortParam = (path: string, sort: Sort | null): string => {
  if (!sort) return path;

  const separator = path.includes("?") ? "&" : "?";

  return `${path}${separator}${SORT_PARAM}=${sort}`;
};

// The board's search box narrows a column to the issues whose name contains it.
export const filterIssuesBySearch = (issues: Issue[], search: string): Issue[] =>
  issues.filter((issue) => issue.name.toLowerCase().includes(search));
