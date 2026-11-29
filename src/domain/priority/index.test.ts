import { describe, expect, it } from "vitest";
import * as priority from "./index";

describe("@domain/priority", () => {
  it("re-exports the module and its mocks", () => {
    expect(Object.keys(priority)).toEqual(
      expect.arrayContaining(["prioritiesMock", "priorityLow", "priorityMedium", "priorityHigh"])
    );
  });
});
