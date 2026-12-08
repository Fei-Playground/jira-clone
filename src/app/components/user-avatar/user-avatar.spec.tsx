import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test } from "vitest";
import tailwindConfig from "../../../../tailwind.config.js";
import { UserAvatar } from "./user-avatar";

afterEach(cleanup);

// The dot's colour class only paints the presence green if the Tailwind theme
// maps it to the token, so that mapping is part of the colour the request set.
const backgroundColours = tailwindConfig.theme.colors.background;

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
  test("draws the dot in the presence colour with a surface ring", () => {
    render(<UserAvatar name="Cher" online />);

    const dot = screen.getByRole("img", { name: "Online" });
    expect(dot.className).toContain("bg-background-online");
    expect(dot.className).toContain("ring-2");
    expect(dot.className).toContain("ring-elevation-surface");
  });
});

describe("UserAvatar regressions", () => {
  test("shows exactly the initials the name calls for", async () => {
    const expected: Array<[string, string]> = [
      ["Cher", "CH"],
      ["Ada  Lovelace", "AL"],
      ["  Cher  ", "CH"],
      ["Little Green Men", "LG"],
    ];

    for (const [name, initials] of expected) {
      const { container, unmount } = render(<UserAvatar name={name} />);
      await waitFor(() => expect(container.textContent).toBe(initials));
      unmount();
    }
  });

  test("renders a name that holds no letters as an empty fallback", async () => {
    const { container } = render(<UserAvatar name="   " />);

    const avatarRoot = container.firstElementChild;
    if (!avatarRoot) throw new Error("The avatar did not render");

    // The fallback mounts on a timer, so wait for it before reading its text.
    await waitFor(() => expect(avatarRoot.childElementCount).toBe(1));
    expect(avatarRoot.textContent).toBe("");
  });

  test("sizes the presence dot at a quarter of the avatar, in its bottom-right corner", async () => {
    render(<UserAvatar name="Cher" size={40} online />);

    const dot = screen.getByRole("img", { name: "Online" });
    const avatarRoot = dot.parentElement;
    if (!avatarRoot)
      throw new Error("The presence dot is not inside the avatar");

    expect(dot.style.width).toBe("10px");
    expect(dot.style.height).toBe("10px");
    expect(dot.className).toContain("absolute");
    expect(dot.className).toContain("bottom-0");
    expect(dot.className).toContain("right-0");
    // An absolutely positioned dot lands in the corner of its offset parent,
    // so the avatar itself has to be the box it is positioned against.
    expect(avatarRoot.className).toContain("relative");
    expect(avatarRoot.contains(await screen.findByText("CH"))).toBe(true);
  });

  test("paints the dot with the online theme colour instead of the success shade", () => {
    render(<UserAvatar name="Cher" online />);

    const dot = screen.getByRole("img", { name: "Online" });
    expect(dot.className).toContain("bg-background-online");
    expect(dot.className).not.toContain("bg-background-success");
    expect(backgroundColours.online).toBe("var(--color-background-online)");
  });

  test("reveals the name with (online) in the tooltip on hover", async () => {
    const user = userEvent.setup();
    render(<UserAvatar name="Ada Lovelace" tooltip online />);

    const box = tooltipBox("Ada Lovelace (online)");
    expect(box.className).toContain("hidden");

    await user.hover(await screen.findByText("AL"));

    expect(box.className).not.toContain("hidden");
    expect(box.textContent).toBe("Ada Lovelace (online)");
  });
});
