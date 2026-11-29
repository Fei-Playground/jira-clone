import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ErrorBase } from "./error-base";

describe("ErrorBase image alternative text", () => {
  it("describes the 404 illustration as a missing page", () => {
    render(<ErrorBase variant="404" message="Go home" href="/" />);

    expect(screen.getByRole("img", { name: "Page not found" })).toBeTruthy();
  });

  it("describes the 500 illustration as a server error", () => {
    render(<ErrorBase variant="500" message="Go home" href="/" />);

    expect(screen.getByRole("img", { name: "Server error" })).toBeTruthy();
  });
});
