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

export const SORT_PARAM = "sortBy";

/** Returns the sort held by the `sortBy` search param, or null when it is missing or invalid. */
export const getSortFromSearchParams = (searchParams: URLSearchParams): Sort | null => {
  const sort = searchParams.get(SORT_PARAM);
  return sort !== null && isValidSort(sort) ? sort : null;
};

/** Same as `getSortFromSearchParams`, but falls back to the default sort. */
export const getSortOrDefault = (searchParams: URLSearchParams): Sort =>
  getSortFromSearchParams(searchParams) ?? DEFAULT_SORT;

/** Adds `sortBy=<sort>` to a path, using `?` or `&` depending on its existing query. A null sort leaves the path as is. */
export const withSortParam = (path: string, sort: Sort | null): string => {
  if (sort === null) return path;
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}${SORT_PARAM}=${sort}`;
};

/** Board url a user returns to after an issue action, keeping the sort when it is valid. */
export const getBoardUrl = (projectId: string, searchParams: URLSearchParams): string =>
  withSortParam(`/projects/${projectId}/board`, getSortFromSearchParams(searchParams));
