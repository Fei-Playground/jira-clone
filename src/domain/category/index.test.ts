import { describe, expect, it } from "vitest";
import * as category from "./index";

describe("@domain/category", () => {
  it("re-exports the module and its mocks", () => {
    expect(Object.keys(category)).toEqual(
      expect.arrayContaining([
        "categoryTypes",
        "categoryTypeDict",
        "categoriesMock1",
        "categoriesMock2",
      ])
    );
  });
});
