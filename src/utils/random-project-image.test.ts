import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRandomProjectImage } from "./random-project-image";

const PROJECT_IMAGES_DIR = path.resolve(process.cwd(), "public", "images", "projects");

const imageExists = (imagePath: string): boolean =>
  fs.existsSync(path.join(PROJECT_IMAGES_DIR, path.basename(imagePath)));

describe("getRandomProjectImage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns the path of a project cover image", () => {
    expect(getRandomProjectImage()).toMatch(/^\/images\/projects\/\d+\.svg$/);
  });

  it("stays between the first and the last available image", () => {
    const random = vi.spyOn(Math, "random");

    random.mockReturnValue(0);
    expect(getRandomProjectImage()).toBe("/images/projects/1.svg");

    random.mockReturnValue(0.999999);
    expect(getRandomProjectImage()).toBe("/images/projects/25.svg");
  });

  it("only ever points at an image that ships in public/", () => {
    const random = vi.spyOn(Math, "random");
    const images = new Set<string>();

    for (let value = 0; value < 1; value += 0.01) {
      random.mockReturnValue(value);
      images.add(getRandomProjectImage());
    }

    expect(images.size).toBeGreaterThan(1);
    for (const imagePath of images) {
      expect(imageExists(imagePath), `${imagePath} is missing from public/`).toBe(true);
    }
  });
});
