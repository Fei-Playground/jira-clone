import { useSearchParams } from "react-router";
import { getSortFromSearchParams, Sort } from "@domain/filter";

export const useSortBy = (): Sort | null => {
  const [searchParams] = useSearchParams();

  return getSortFromSearchParams(searchParams);
};
