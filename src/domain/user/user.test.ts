import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import { getRandomPastelColor } from "./user";
import type { User, UserId } from "./user";

const channels = (hex: string): number[] =>
  [1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16));

describe("getRandomPastelColor", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns a six-digit hex colour", () => {
    expect(getRandomPastelColor()).toMatch(/^#[0-9a-f]{6}$/);
  });

  it("returns a light colour rather than a saturated one", () => {
    const color = getRandomPastelColor();

    expect(Math.min(...channels(color))).toBeGreaterThanOrEqual(128);
  });

  it("derives the colour from the three random values it draws", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);

    expect(getRandomPastelColor()).toBe("#e2cfcf");
  });

  it("returns a different colour once the random values change", () => {
    const random = vi.spyOn(Math, "random").mockReturnValue(0);
    const first = getRandomPastelColor();

    random.mockReturnValue(0.5);

    expect(getRandomPastelColor()).not.toBe(first);
  });
});

describe("User", () => {
  it("carries an id and a name, with an optional image and colour", () => {
    const user: User = {
      id: "1c6855bf-9a0f-4a45-9641-7b7c7855c570",
      name: "Daniel Serrano",
      color: getRandomPastelColor(),
    };

    expect(user.color).toMatch(/^#[0-9a-f]{6}$/);
    expectTypeOf(user.id).toEqualTypeOf<UserId>();
    expectTypeOf(user.name).toEqualTypeOf<string>();
    expectTypeOf(user.image).toEqualTypeOf<string | undefined>();
    expectTypeOf(user.color).toEqualTypeOf<string | undefined>();
  });
});
