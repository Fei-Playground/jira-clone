import { describe, expect, expectTypeOf, it } from "vitest";
import { userMock1, userMock2, usersMock } from "./user.mock";
import type { User } from "./user";

describe("usersMock", () => {
  it("holds users that all have an id and a name", () => {
    expect(usersMock.length).toBeGreaterThan(0);

    for (const user of usersMock) {
      expect(user.id.trim()).not.toBe("");
      expect(user.name.trim()).not.toBe("");
    }
  });

  it("gives every user a unique id", () => {
    const ids = usersMock.map((user) => user.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("is typed as a list of users", () => {
    expectTypeOf(usersMock).toEqualTypeOf<User[]>();
  });
});

describe("userMock1 and userMock2", () => {
  it("point at the first two users", () => {
    expect(userMock1).toBe(usersMock[0]);
    expect(userMock2).toBe(usersMock[1]);
  });

  it("name the reporter and the asignee the other mocks are built on", () => {
    expect(userMock1.name).toBe("Daniel Serrano");
    expect(userMock2.name).toBe("Woody");
  });
});
