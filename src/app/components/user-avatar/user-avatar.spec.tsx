import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { UserAvatar } from "./user-avatar";

afterEach(cleanup);

const cases: Array<[string, string]> = [
  ["Cher", "CH"],
  ["Ada Lovelace", "AL"],
  ["Ada  Lovelace", "AL"],
];

describe("UserAvatar", () => {
  for (const [name, initials] of cases) {
    test(`shows "${initials}" for "${name}"`, async () => {
      render(<UserAvatar name={name} />);

      // The fallback mounts on a timeout, so wait for its text.
      expect(await screen.findByText(initials)).toBeTruthy();
    });
  }
});

describe("UserAvatar presence dot", () => {
  test("shows the dot when online", () => {
    render(<UserAvatar name="Cher" online />);

    expect(screen.getByRole("img", { name: "Online" })).toBeTruthy();
  });

  test("shows no dot when online is false", () => {
    render(<UserAvatar name="Cher" online={false} />);

    expect(screen.queryByRole("img", { name: "Online" })).toBeNull();
  });

  test("shows no dot when online is missing", () => {
    render(<UserAvatar name="Cher" />);

    expect(screen.queryByRole("img", { name: "Online" })).toBeNull();
  });

  test("sizes the dot at a quarter of the avatar", () => {
    render(<UserAvatar name="Cher" size={40} online />);

    const dot = screen.getByRole("img", { name: "Online" });
    expect(dot.style.width).toBe("10px");
    expect(dot.style.height).toBe("10px");
  });

  test("keeps the initials while online", async () => {
    render(<UserAvatar name="Cher" online />);

    expect(await screen.findByText("CH")).toBeTruthy();
  });
});

describe("UserAvatar tooltip", () => {
  test('adds "(online)" when online', () => {
    render(<UserAvatar name="Ada Lovelace" tooltip online />);

    expect(screen.getByText("Ada Lovelace (online)")).toBeTruthy();
  });

  test("keeps the plain name when online is false", () => {
    render(<UserAvatar name="Ada Lovelace" tooltip online={false} />);

    expect(screen.getByText("Ada Lovelace")).toBeTruthy();
    expect(screen.queryByText("Ada Lovelace (online)")).toBeNull();
  });

  test("keeps the plain name when online is missing", () => {
    render(<UserAvatar name="Ada Lovelace" tooltip />);

    expect(screen.getByText("Ada Lovelace")).toBeTruthy();
    expect(screen.queryByText("Ada Lovelace (online)")).toBeNull();
  });
});
