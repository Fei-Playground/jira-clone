import { isInaccessible, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UserAvatar } from "./user-avatar";

describe("UserAvatar", () => {
  it("is one image named after the user, whether it shows a photo or initials", async () => {
    render(<UserAvatar name="Daniel Serrano" color="#dae3f9" />);

    const avatar = screen.getByRole("img", { name: "Daniel Serrano" });
    expect((await screen.findByText("DS")).closest("[role=img]")).toBe(avatar);
    // The inner <img> is never a second, redundant announcement
    expect(screen.getAllByRole("img")).toHaveLength(1);
  });

  it("is hidden from assistive tech when decorative", async () => {
    const { container } = render(
      <UserAvatar decorative name="Daniel Serrano" color="#dae3f9" />
    );

    // The initials are not read out, and nothing names or roles the avatar
    expect(isInaccessible(await screen.findByText("DS"))).toBe(true);
    expect(screen.queryByRole("img")).toBeNull();
    expect(container.querySelector("[role]")).toBeNull();
    expect(container.querySelector("[aria-label]")).toBeNull();
  });

  it("is not hidden from assistive tech when it is not decorative", async () => {
    render(<UserAvatar name="Daniel Serrano" color="#dae3f9" />);

    expect(isInaccessible(await screen.findByText("DS"))).toBe(false);
  });
});

describe("UserAvatar photo", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("gives the photo an empty alt so the avatar is announced once", async () => {
    // jsdom never loads images, so report every image as loaded
    vi.stubGlobal(
      "Image",
      class extends EventTarget {
        complete = true;
        naturalWidth = 10;
        set src(_value: string) {}
      }
    );
    const { container } = render(
      <UserAvatar name="Woody" image="woody.webp" color="#dae3f9" />
    );

    const photo = await vi.waitFor(() => {
      const img = container.querySelector("img");
      if (!img) throw new Error("photo not rendered yet");
      return img;
    });
    expect(photo.getAttribute("alt")).toBe("");
    expect(photo.getAttribute("src")).toBe("/avatars/woody-min.webp");
    expect(screen.getAllByRole("img", { name: "Woody" })).toHaveLength(1);
  });
});

describe("UserAvatar tooltip", () => {
  it("renders no tooltip unless asked for", () => {
    render(<UserAvatar name="Woody" color="#dae3f9" />);

    expect(screen.queryByRole("tooltip", { hidden: true })).toBeNull();
  });

  it("still shows on mouse hover and hides when the mouse leaves", async () => {
    const user = userEvent.setup();
    render(<UserAvatar tooltip name="Woody" color="#dae3f9" />);
    const tooltip = screen.getByRole("tooltip", { hidden: true });

    await user.hover(screen.getByRole("img", { name: "Woody" }));
    expect(tooltip.className).toContain("flex");

    await user.unhover(screen.getByRole("img", { name: "Woody" }));
    expect(tooltip.className).toContain("hidden");
  });

  it("shows the name when the avatar's tooltip target gets keyboard focus and hides it on blur", async () => {
    const user = userEvent.setup();
    render(
      <>
        <button>before</button>
        <UserAvatar tooltip name="Woody" color="#dae3f9" />
        <button>after</button>
      </>
    );
    // role=tooltip is in the tree but display:none class until visible
    const tooltip = screen.getByRole("tooltip", { hidden: true });
    expect(tooltip.className).toContain("hidden");

    // Focus inside the tooltip wrapper reveals it
    const avatar = screen.getByRole("img", { name: "Woody" });
    avatar.tabIndex = 0;
    await user.tab(); // before
    await user.tab(); // avatar
    expect(document.activeElement).toBe(avatar);
    expect(tooltip.className).toContain("flex");
    expect(tooltip.textContent).toBe("Woody");

    await user.tab(); // after
    expect(tooltip.className).toContain("hidden");
  });

  it("dismisses the tooltip with Escape while focus stays on the target", async () => {
    const user = userEvent.setup();
    render(<UserAvatar tooltip name="Woody" color="#dae3f9" />);
    const avatar = screen.getByRole("img", { name: "Woody" });
    avatar.tabIndex = 0;
    const tooltip = screen.getByRole("tooltip", { hidden: true });

    await user.tab();
    expect(tooltip.className).toContain("flex");

    await user.keyboard("a");
    expect(tooltip.className).toContain("flex");

    await user.keyboard("{Escape}");
    expect(tooltip.className).toContain("hidden");
    expect(document.activeElement).toBe(avatar);
  });
});
