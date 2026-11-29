import { afterEach, describe, expect, it, vi } from "vitest";
import { getRandomProjectImage } from "./random-project-image";

const IMAGE_PATH = /^\/images\/projects\/(\d+)\.svg$/;

const indexOf = (path: string): number => Number(IMAGE_PATH.exec(path)?.[1]);

describe("getRandomProjectImage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns the path of a project image", () => {
    expect(getRandomProjectImage()).toMatch(IMAGE_PATH);
  });

  it("draws an index from the range it picks from, both ends included", () => {
    for (let attempt = 0; attempt < 200; attempt += 1) {
      const index = indexOf(getRandomProjectImage());

      expect(Number.isInteger(index)).toBe(true);
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThanOrEqual(26);
    }
  });

  it("maps the lowest random value to the first index", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);

    expect(getRandomProjectImage()).toBe("/images/projects/0.svg");
  });

  it("maps the highest random value to the last index", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.999999);

    expect(getRandomProjectImage()).toBe("/images/projects/26.svg");
  });
});
