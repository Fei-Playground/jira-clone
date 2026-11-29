import { describe, expect, it } from "vitest";
import * as comment from "./index";

describe("@domain/comment", () => {
  it("re-exports the module and its mocks", () => {
    expect(Object.keys(comment)).toEqual(
      expect.arrayContaining([
        "commentMock1",
        "commentMock2",
        "commentMock3",
        "commentMock4",
        "commentMock5",
      ])
    );
  });
});
