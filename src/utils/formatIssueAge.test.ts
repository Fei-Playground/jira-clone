// @vitest-environment node
import { describe, expect, it } from "vitest";
import { formatIssueAge } from "./formatIssueAge";

const _1minute = 60 * 1000;
const _1hour = 60 * _1minute;
const _1day = 24 * _1hour;
const _1week = 7 * _1day;

const now = new Date("2024-06-15T12:00:00Z").valueOf();
const ageOf = (msAgo: number): string => formatIssueAge(now - msAgo, now);

describe("formatIssueAge", () => {
  it("shows days for an issue created within the last week", () => {
    expect(ageOf(3 * _1day)).toBe("3d");
    expect(ageOf(1 * _1day)).toBe("1d");
  });

  it("shows weeks for an issue created more than a week ago", () => {
    expect(ageOf(2 * _1week)).toBe("2w");
    expect(ageOf(4 * _1week)).toBe("4w");
  });

  it("shows hours and minutes for an issue created today", () => {
    expect(ageOf(5 * _1hour)).toBe("5h");
    expect(ageOf(20 * _1minute)).toBe("20m");
  });

  it("shows months and years for old issues", () => {
    expect(formatIssueAge(new Date("2024-03-15T12:00:00Z").valueOf(), now)).toBe(
      "3mo"
    );
    expect(formatIssueAge(new Date("2022-06-15T12:00:00Z").valueOf(), now)).toBe(
      "2y"
    );
  });

  it("never shows a negative age for a timestamp in the future", () => {
    expect(ageOf(-5 * _1day)).toBe("now");
    expect(ageOf(0)).toBe("now");
  });
});
