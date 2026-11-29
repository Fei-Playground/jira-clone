import { useSyncExternalStore } from "react";
import { getLocalToday } from "@utils/due-date";

const subscribe = () => () => undefined;
const getServerSnapshot = (): string | null => null;

/**
 * Today's date (`YYYY-MM-DD`) in the visitor's timezone, or `null` while rendering on the server.
 * The server doesn't know the visitor's timezone, so the real value is only read in the browser;
 * React hydrates with `null` first, which keeps server and client markup identical.
 */
export const useToday = (): string | null =>
  useSyncExternalStore(subscribe, getLocalToday, getServerSnapshot);
