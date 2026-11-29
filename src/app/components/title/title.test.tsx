import { isInaccessible, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Title } from "./title";

describe("Title accessibility", () => {
  it("is a textbox named Title", () => {
    render(<Title initTitle="Fix login" />);

    const title = screen.getByRole("textbox", { name: "Title" });
    expect(title.getAttribute("aria-invalid")).toBe("false");
    expect(title.getAttribute("aria-describedby")).toBeNull();
  });

  it("flags an empty title as invalid and ties the error message to the field", () => {
    render(<Title initTitle="" error="Title is required" />);

    const title = screen.getByRole("textbox", { name: "Title" });
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toBe("Title is required");
    expect(title.getAttribute("aria-invalid")).toBe("true");
    expect(title.getAttribute("aria-describedby")).toBe(alert.id);
    expect(alert.id).not.toBe("");
  });

  it("flags a title of only spaces as invalid", () => {
    render(<Title initTitle="   " error="Title is required" />);

    expect(
      screen
        .getByRole("textbox", { name: "Title" })
        .getAttribute("aria-invalid")
    ).toBe("true");
  });

  it("clears the invalid state once the user types a title", async () => {
    const user = userEvent.setup();
    render(<Title initTitle="" error="Title is required" />);

    await user.type(screen.getByRole("textbox", { name: "Title" }), "Hello");

    const title = screen.getByRole("textbox", { name: "Title" });
    expect(title.getAttribute("aria-invalid")).toBe("false");
    expect(title.getAttribute("aria-describedby")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("does not flag an empty title when the server reported no error", () => {
    render(<Title initTitle="" />);

    expect(
      screen
        .getByRole("textbox", { name: "Title" })
        .getAttribute("aria-invalid")
    ).toBe("false");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("hides the invisible mirror text used to size the field from assistive tech", () => {
    const { container } = render(<Title initTitle="Fix login" />);

    const mirror = container.querySelector("p");
    expect(mirror?.textContent).toBe("Fix login");
    expect(isInaccessible(mirror as HTMLElement)).toBe(true);
  });
});
