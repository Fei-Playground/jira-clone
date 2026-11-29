import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PriorityIcon } from "./priority-icon";

describe("PriorityIcon", () => {
  it("is an image with the given accessible name when a label is passed", () => {
    render(<PriorityIcon priority="high" label="High priority" />);

    const icon = screen.getByRole("img", { name: "High priority" });
    expect(icon.getAttribute("aria-hidden")).toBeNull();
  });

  it("is hidden from assistive tech when it sits next to its own text", () => {
    const { container } = render(<PriorityIcon priority="low" />);

    const icon = container.firstElementChild as HTMLElement;
    expect(screen.queryByRole("img")).toBeNull();
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.getAttribute("role")).toBeNull();
    expect(icon.getAttribute("aria-label")).toBeNull();
  });
});
