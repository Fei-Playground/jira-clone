import { describe, expect, it } from "vitest";
import { formatDateTime } from "./formatDateTime";

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const pad = (value: number): string => String(value).padStart(2, "0");

// Built from the local parts of the date rather than from toLocaleDateString, so the
// expectation does not just repeat the implementation. The instants are picked so that no
// time zone puts them at midnight, which some ICU versions render as "24:00" instead of
// "00:00".
const expected = (timestamp: number): string => {
  const date = new Date(timestamp);
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  const day = `${SHORT_MONTHS[date.getMonth()]} ${pad(date.getDate())}, ${date.getFullYear()}`;

  return `${time} · ${day}`;
};

describe("formatDateTime", () => {
  it("formats a timestamp as the time, a middot and the date", () => {
    const timestamp = new Date("2022-01-18T09:00:00Z").valueOf();

    expect(formatDateTime(timestamp)).toBe(expected(timestamp));
  });

  it("pads the hours, the minutes and the day to two digits", () => {
    const timestamp = new Date("2022-03-05T07:05:00Z").valueOf();

    expect(formatDateTime(timestamp)).toMatch(/^\d{2}:\d{2} · [A-Z][a-z]{2} \d{2}, \d{4}$/);
    expect(formatDateTime(timestamp)).toBe(expected(timestamp));
  });

  it("uses a 24-hour clock", () => {
    const timestamp = new Date("2022-01-18T13:45:00Z").valueOf();

    expect(formatDateTime(timestamp)).toBe(expected(timestamp));
    expect(formatDateTime(timestamp)).not.toMatch(/AM|PM/i);
  });

  it("writes the month in English, short", () => {
    expect(formatDateTime(new Date("2022-12-24T09:00:00Z").valueOf())).toContain("Dec");
  });

  it("is stable for one timestamp and different a day later", () => {
    const day = new Date("2022-01-18T09:00:00Z").valueOf();
    const nextDay = new Date("2022-01-19T09:00:00Z").valueOf();

    expect(formatDateTime(day)).toBe(formatDateTime(day));
    expect(formatDateTime(day)).not.toBe(formatDateTime(nextDay));
  });
});
