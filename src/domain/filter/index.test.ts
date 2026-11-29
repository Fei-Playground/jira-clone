import { describe, expect, it } from "vitest";
import * as filter from "./index";

describe("@domain/filter", () => {
  it("re-exports the module", () => {
    expect(Object.keys(filter)).toEqual(
      expect.arrayContaining(["sorts", "DEFAULT_SORT", "sortDict", "sortList", "isValidSort"])
    );
  });
});
