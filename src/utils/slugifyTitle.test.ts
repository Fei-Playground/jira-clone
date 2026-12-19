// @vitest-environment node
import { describe, expect, it } from "vitest";
import { slugifyTitle } from "./slugifyTitle";

describe("slugifyTitle", () => {
  it.each([
    ["Fix: login bug!", "fix-login-bug"],
    ["Fix Login Bug", "fix-login-bug"],
    ["don't break the build", "dont-break-the-build"],
    ["don’t break the build", "dont-break-the-build"],
    ["Café ünïcode task", "cafe-unicode-task"],
    ["  Release 2 -- retro!!  ", "release-2-retro"],
    ["Upgrade to version 1.0.3", "upgrade-to-version-1-0-3"],
  ])("turns %j into the slug %j", (title, slug) => {
    expect(slugifyTitle(title)).toBe(slug);
  });

  it("does not leave a dash at either end of the slug", () => {
    expect(slugifyTitle("---Hello, world!---")).toBe("hello-world");
    expect(slugifyTitle("(hotfix)")).toBe("hotfix");
  });

  it("keeps a title that is already a slug as it is", () => {
    expect(slugifyTitle("fix-login-bug")).toBe("fix-login-bug");
  });

  it.each(["", "   ", "!!!", "日本語"])(
    "is empty when the title has nothing sluggable left (%j)",
    (title) => {
      expect(slugifyTitle(title)).toBe("");
    }
  );
});
