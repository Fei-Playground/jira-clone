// @vitest-environment node
// jsdom is not installed in this repo, so this spec runs on the node
// environment instead of the jsdom one vite.config.ts asks for. It only calls
// the helper, so it needs no DOM.
import { describe, expect, it } from "vitest";
import { DUE_SOON_DAYS, formatIssueDueLabel, isDueSoon, OVERDUE_LABEL } from "@utils/dueLabel";

// A zone west of UTC, where "2024-05-20" parsed as UTC midnight lands on the
// previous local day: it is what makes the date-only handling observable. The
// helper creates its dates when it is called, so setting the zone here is enough.
process.env.TZ = "America/New_York";

// Monday 20 May 2024, 10:30 in the local zone above.
const today = new Date(2024, 4, 20, 10, 30);

describe("formatIssueDueLabel", () => {
  it("returns an empty string when the issue carries no due date", () => {
    expect(formatIssueDueLabel(null, today)).toBe("");
    expect(formatIssueDueLabel("", today)).toBe("");
    expect(formatIssueDueLabel("   ", today)).toBe("");
  });

  it("returns an empty string when the due date cannot be read", () => {
    expect(formatIssueDueLabel("not-a-date", today)).toBe("");
  });

  it("labels a due date on the current day", () => {
    expect(formatIssueDueLabel("2024-05-20", today)).toBe("Due today");
  });

  it("labels a due date on the following day", () => {
    expect(formatIssueDueLabel("2024-05-21", today)).toBe("Due tomorrow");
  });

  it("counts the days left for a later due date", () => {
    expect(formatIssueDueLabel("2024-05-25", today)).toBe("Due in 5 days");
  });

  it("counts the days left across the end of a month", () => {
    expect(formatIssueDueLabel("2024-06-03", today)).toBe("Due in 14 days");
  });

  it("labels a past due date as overdue", () => {
    expect(formatIssueDueLabel("2024-05-19", today)).toBe("Overdue");
    expect(OVERDUE_LABEL).toBe("Overdue");
  });
});

describe("isDueSoon", () => {
  it("is true for a due date later today and for the two days after", () => {
    expect(DUE_SOON_DAYS).toBe(2);
    expect(isDueSoon("2024-05-20", today)).toBe(true);
    expect(isDueSoon("2024-05-21", today)).toBe(true);
    expect(isDueSoon("2024-05-22", today)).toBe(true);
  });

  it("is false once the due date is further off", () => {
    expect(isDueSoon("2024-05-23", today)).toBe(false);
    expect(isDueSoon("2024-06-03", today)).toBe(false);
  });

  it("is false for an overdue date, which is never 'soon'", () => {
    expect(isDueSoon("2024-05-19", today)).toBe(false);
    expect(isDueSoon("2024-04-01", today)).toBe(false);
  });

  it("is false when there is no due date to read", () => {
    expect(isDueSoon(null, today)).toBe(false);
    expect(isDueSoon("", today)).toBe(false);
    expect(isDueSoon("   ", today)).toBe(false);
    expect(isDueSoon("not-a-date", today)).toBe(false);
  });

  it("reads a timestamp by the local day it falls on", () => {
    // 02:00 UTC on 21 May is 22:00 on 20 May in this zone: still today.
    expect(isDueSoon("2024-05-21T02:00:00Z", today)).toBe(true);
    expect(isDueSoon("2024-05-24T02:00:00Z", today)).toBe(false);
  });
});

describe("formatIssueDueLabel with a timestamp instead of a plain date", () => {
  it("reads the local day the timestamp falls on", () => {
    // 02:00 UTC on 21 May is 22:00 on 20 May in this zone, so it is still due today.
    expect(formatIssueDueLabel("2024-05-21T02:00:00Z", today)).toBe("Due today");
  });

  it("ignores the time of day on the due date itself", () => {
    expect(formatIssueDueLabel("2024-05-21T23:59:00", today)).toBe("Due tomorrow");
  });
});
