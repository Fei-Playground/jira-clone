import { afterEach, describe, expect, it, vi } from "vitest";
import { getRandomPastelColor } from "./user";

const channels = (color: string): number[] =>
  [0, 1, 2].map((index) => parseInt(color.slice(1 + index * 2, 3 + index * 2), 16));

describe("getRandomPastelColor", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns a six-digit hex colour", () => {
    for (let call = 0; call < 25; call += 1) {
      expect(getRandomPastelColor()).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("stays light for every combination of the random inputs", () => {
    const random = vi.spyOn(Math, "random");

    for (const hue of [0, 0.25, 0.5, 0.75, 1]) {
      for (const saturation of [0, 0.5, 1]) {
        for (const lightness of [0, 0.5, 1]) {
          random
            .mockReturnValueOnce(hue)
            .mockReturnValueOnce(saturation)
            .mockReturnValueOnce(lightness);

          const color = getRandomPastelColor();

          expect(color).toMatch(/^#[0-9a-f]{6}$/);
          expect(Math.min(...channels(color)), `${color} is too dark`).toBeGreaterThan(160);
        }
      }
    }
  });
});
