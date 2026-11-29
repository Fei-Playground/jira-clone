import { describe, expect, it } from "vitest";
import * as utils from "./index";

describe("@utils", () => {
  it("re-exports the utilities of the folder", () => {
    expect(Object.keys(utils)).toEqual(
      expect.arrayContaining([
        "dnull",
        "formatProperties",
        "formatTags",
        "getRandomProjectImage",
        "textAreOnlySpaces",
      ])
    );
  });
});
