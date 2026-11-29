import "@testing-library/jest-dom/vitest";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Spinner } from "./spinner";

describe("Spinner", () => {
  it("paints the loading track with the current text colour", () => {
    const { container } = render(<Spinner />);
    const spinner = container.querySelector("svg");

    expect(spinner).toBeInTheDocument();
    // The colour must come from the theme's text colour the spinner sits in,
    // not from a class the Tailwind config never declared.
    expect(spinner).toHaveClass("text-current");
    expect(spinner).not.toHaveClass("fill-grey-600");

    const [track, head] = Array.from(
      container.querySelectorAll("path")
    ) as SVGPathElement[];

    expect(track).toHaveAttribute("fill", "currentColor");
    expect(track).toHaveAttribute("opacity", "0.3");
    expect(head).toHaveAttribute("fill", "currentColor");
  });
});
