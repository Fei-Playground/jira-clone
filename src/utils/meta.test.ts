import { describe, expect, it } from "vitest";
import { formatProperties, formatTags } from "./meta";

describe("formatTags", () => {
  it("turns a record into name/content pairs, in the order of the record", () => {
    expect(formatTags({ charset: "utf-8", title: "Jira clone - Login" })).toEqual([
      { name: "charset", content: "utf-8" },
      { name: "title", content: "Jira clone - Login" },
    ]);
  });

  it("keeps a key that already carries a namespace", () => {
    expect(formatTags({ "og:site_name": "Jira clone" })).toEqual([
      { name: "og:site_name", content: "Jira clone" },
    ]);
  });

  it("returns an empty list for an empty record", () => {
    expect(formatTags({})).toEqual([]);
  });
});

describe("formatProperties", () => {
  it("turns a record into property/content pairs, in the order of the record", () => {
    const properties = {
      "og:title": "Jira clone - Login",
      "og:image": "https://jira-clone.fly.dev/static/images/readme/projects.png",
    };

    expect(formatProperties(properties)).toEqual([
      { property: "og:title", content: "Jira clone - Login" },
      {
        property: "og:image",
        content: "https://jira-clone.fly.dev/static/images/readme/projects.png",
      },
    ]);
  });

  it("returns an empty list for an empty record", () => {
    expect(formatProperties({})).toEqual([]);
  });
});
