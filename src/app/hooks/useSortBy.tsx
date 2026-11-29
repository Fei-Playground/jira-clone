import { useSearchParams } from "react-router";
import { getSortFromParams, Sort } from "@domain/filter";

export const useSortBy = (): Sort | null => {
  const [searchParams] = useSearchParams();

  return getSortFromParams(searchParams);
};
