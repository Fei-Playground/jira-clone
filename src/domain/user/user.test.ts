import { afterEach, describe, expect, it, vi } from "vitest";
import { getRandomPastelColor } from "./user";

const HEX_COLOR = /^#[0-9a-f]{6}$/;

const channels = (color: string): number[] =>
  [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16));

describe("getRandomPastelColor", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns a six digit hex colour", () => {
    for (let i = 0; i < 50; i++) {
      expect(getRandomPastelColor()).toMatch(HEX_COLOR);
    }
  });

  it("returns the same colour for the same random source", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);

    expect(getRandomPastelColor()).toBe("#d6f5f5");
    expect(getRandomPastelColor()).toBe("#d6f5f5");
  });

  it("returns different colours for different random sources", () => {
    const random = vi.spyOn(Math, "random");

    random.mockReturnValue(0.1);
    const first = getRandomPastelColor();

    random.mockReturnValue(0.9);
    const second = getRandomPastelColor();

    expect(first).not.toBe(second);
  });

  it("stays light enough to read dark initials on", () => {
    for (let i = 0; i < 50; i++) {
      expect(Math.min(...channels(getRandomPastelColor()))).toBeGreaterThan(170);
    }
  });
});
