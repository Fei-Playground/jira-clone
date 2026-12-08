import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test } from "vitest";
import { UserAvatar } from "./user-avatar";

afterEach(cleanup);

// The tooltip keeps its text in the DOM and only toggles the visibility of the
// box that holds it, so a test has to reach that box to know what is on screen.
const tooltipBox = (title: string): HTMLElement => {
  const box = screen.getByText(title).parentElement;
  if (!box) throw new Error(`No tooltip box around "${title}"`);
  return box;
};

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

describe("UserAvatar tooltip on hover", () => {
  test("reveals the online title on hover", async () => {
    const user = userEvent.setup();
    render(<UserAvatar name="Ada Lovelace" tooltip online />);

    const box = tooltipBox("Ada Lovelace (online)");
    expect(box.className).toContain("hidden");

    await user.hover(await screen.findByText("AL"));

    expect(box.className).not.toContain("hidden");
  });

  test("reveals the plain title on hover when the avatar is offline", async () => {
    const user = userEvent.setup();
    render(<UserAvatar name="Ada Lovelace" tooltip />);

    const box = tooltipBox("Ada Lovelace");
    expect(box.className).toContain("hidden");

    await user.hover(await screen.findByText("AL"));

    expect(box.className).not.toContain("hidden");
    expect(screen.queryByText("Ada Lovelace (online)")).toBeNull();
  });

  test("shows no tooltip at all when the tooltip prop is off", () => {
    render(<UserAvatar name="Cher" online />);

    expect(screen.queryByText("Cher (online)")).toBeNull();
  });
});

describe("UserAvatar online dot style", () => {
  test("draws the dot in the success colour with a surface ring", () => {
    render(<UserAvatar name="Cher" online />);

    const dot = screen.getByRole("img", { name: "Online" });
    expect(dot.className).toContain("bg-background-success-bold");
    expect(dot.className).toContain("ring-2");
    expect(dot.className).toContain("ring-elevation-surface");
  });
});
