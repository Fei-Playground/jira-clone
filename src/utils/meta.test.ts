import { describe, expect, it } from "vitest";
import { formatProperties, formatTags } from "./meta";

describe("formatTags", () => {
  it("maps a record to the shape the meta tag elements expect", () => {
    const tags = formatTags({ title: "JIRA Clone", description: "A simplified Jira clone" });

    expect(tags).toEqual([
      { name: "title", content: "JIRA Clone" },
      { name: "description", content: "A simplified Jira clone" },
    ]);
  });

  it("returns an empty list when there is nothing to tag", () => {
    expect(formatTags({})).toEqual([]);
  });
});

describe("formatProperties", () => {
  it("maps a record to the shape the meta property elements expect", () => {
    const properties = formatProperties({ "og:type": "website", "og:title": "JIRA Clone" });

    expect(properties).toEqual([
      { property: "og:type", content: "website" },
      { property: "og:title", content: "JIRA Clone" },
    ]);
  });

  it("returns an empty list when there is nothing to describe", () => {
    expect(formatProperties({})).toEqual([]);
  });
});
