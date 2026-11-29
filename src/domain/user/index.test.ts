import { describe, expect, it } from "vitest";
import * as user from "./index";

describe("@domain/user", () => {
  it("re-exports the module and its mocks", () => {
    expect(Object.keys(user)).toEqual(
      expect.arrayContaining(["getRandomPastelColor", "usersMock", "userMock1", "userMock2"])
    );
  });
});
