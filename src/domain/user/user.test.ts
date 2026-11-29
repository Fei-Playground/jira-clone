// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRandomPastelColor } from "./user";
import { userMock1, userMock2, usersMock } from "./user.mock";

const HEX_COLOR = /^#[0-9a-f]{6}$/;

describe("users: getRandomPastelColor", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns a 6 digit hex color", () => {
    for (let i = 0; i < 50; i++) {
      expect(getRandomPastelColor()).toMatch(HEX_COLOR);
    }
  });

  it("is deterministic for a given random value", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    expect(getRandomPastelColor()).toBe(getRandomPastelColor());
  });

  it("returns a light color for the extreme random values", () => {
    for (const random of [0, 0.999999]) {
      vi.spyOn(Math, "random").mockReturnValue(random);
      const hex = getRandomPastelColor();
      expect(hex).toMatch(HEX_COLOR);
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      // pastel colors are bright: every channel stays well above mid-grey
      expect(Math.min(r, g, b)).toBeGreaterThan(128);
      vi.restoreAllMocks();
    }
  });

  it("produces different colors for different random values", () => {
    const spy = vi.spyOn(Math, "random");
    spy.mockReturnValue(0.1);
    const first = getRandomPastelColor();
    spy.mockReturnValue(0.7);
    const second = getRandomPastelColor();
    expect(first).not.toBe(second);
  });
});

describe("users: mocks", () => {
  it("has unique ids and non empty names", () => {
    const ids = usersMock.map((user) => user.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const user of usersMock) {
      expect(user.name.trim()).not.toBe("");
    }
  });

  it("exposes the first two users as the default mocks", () => {
    expect(userMock1).toBe(usersMock[0]);
    expect(userMock2).toBe(usersMock[1]);
  });
});
