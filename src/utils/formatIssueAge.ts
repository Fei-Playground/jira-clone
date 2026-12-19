const _1minute = 60 * 1000;
const _1hour = 60 * _1minute;
const _1day = 24 * _1hour;
const _1week = 7 * _1day;
const _1month = 30 * _1day;
const _1year = 365 * _1day;

/**
 * Turns an issue creation timestamp into a short age label ("3d", "2w").
 * Falls back to "now" for a timestamp in the future, so clock skew never
 * produces a negative age.
 */
export const formatIssueAge = (
  timestamp: number,
  now: number = Date.now()
): string => {
  const age = now - timestamp;

  if (age < _1minute) return "now";
  if (age < _1hour) return `${Math.floor(age / _1minute)}m`;
  if (age < _1day) return `${Math.floor(age / _1hour)}h`;
  if (age < _1week) return `${Math.floor(age / _1day)}d`;
  if (age < _1month) return `${Math.floor(age / _1week)}w`;
  if (age < _1year) return `${Math.floor(age / _1month)}mo`;

  return `${Math.floor(age / _1year)}y`;
};
