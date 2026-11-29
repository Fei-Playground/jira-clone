import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { projectMock1 } from "@domain/project";
import { ProjectContextProvider } from "@app/ui/main/project";
import { Search } from "./search";

const renderSearch = () =>
  render(
    <ProjectContextProvider project={projectMock1}>
      <Search />
    </ProjectContextProvider>
  );

describe("Search filter", () => {
  it("is a textbox named Filter issues", () => {
    renderSearch();

    expect(screen.getByRole("textbox", { name: "Filter issues" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  });

  it("can be cleared from the keyboard, which only fires click", async () => {
    const user = userEvent.setup();
    renderSearch();

    const input = screen.getByRole("textbox", {
      name: "Filter issues",
    }) as HTMLInputElement;
    await user.type(input, "bug");
    expect(input.value).toBe("bug");

    // Tab from the input to the clear button, then activate with Enter
    await user.tab();
    const clear = screen.getByRole("button", { name: "Clear search" });
    expect(document.activeElement).toBe(clear);
    expect(clear.getAttribute("type")).toBe("button");
    await user.keyboard("{Enter}");

    expect(input.value).toBe("");
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  });

  it("still clears on mouse down, which happens before the input blurs", async () => {
    const user = userEvent.setup();
    renderSearch();

    const input = screen.getByRole("textbox", {
      name: "Filter issues",
    }) as HTMLInputElement;
    await user.type(input, "bug");

    fireEvent.mouseDown(screen.getByRole("button", { name: "Clear search" }));

    expect(input.value).toBe("");
  });
});
