import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { userMock1, userMock2, usersMock } from "./user.mock";

const AVATARS_DIR = path.resolve(process.cwd(), "public", "avatars");

describe("usersMock", () => {
  it("gives every user a unique id and a name", () => {
    const ids = usersMock.map((user) => user.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(usersMock.every((user) => user.name.length > 0)).toBe(true);
  });

  it("only points at avatar images that ship in public/", () => {
    const images = usersMock
      .map((user) => user.image)
      .filter((image): image is string => Boolean(image));

    expect(images.length).toBeGreaterThan(0);
    for (const image of images) {
      expect(fs.existsSync(path.join(AVATARS_DIR, image)), `${image} is missing`).toBe(true);
    }
  });
});

describe("user aliases", () => {
  it("points at the first two users", () => {
    expect(userMock1).toBe(usersMock[0]);
    expect(userMock2).toBe(usersMock[1]);
  });
});
