import { describe, expect, it } from "vitest";
import { formatTags } from "@utils/meta";

describe("formatTags", () => {
  it("declares the charset as its own attribute, next to the named tags", () => {
    expect(formatTags({ charset: "utf-8", viewport: "width=device-width" })).toStrictEqual([
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width" },
    ]);
  });
});
