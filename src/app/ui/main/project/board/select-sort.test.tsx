import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub, useLocation } from "react-router";
import { SelectSort } from "./select-sort";

// Radix reads pointer capture and scrolls items into view, neither of which jsdom
// implements. The shims only make the select clickable in the test environment.
Element.prototype.hasPointerCapture = (): boolean => false;
Element.prototype.setPointerCapture = (): void => {};
Element.prototype.releasePointerCapture = (): void => {};
Element.prototype.scrollIntoView = (): void => {};

const BoardUrl = (): JSX.Element => {
  const location = useLocation();

  return <p>{`${location.pathname}${location.search}`}</p>;
};

const SortControls = (): JSX.Element => (
  <>
    <SelectSort />
    <BoardUrl />
  </>
);

const renderBoard = (search: string): HTMLElement => {
  const Stub = createRoutesStub([
    { path: "/board", Component: SortControls, action: async () => null },
  ]);
  const { container } = render(<Stub initialEntries={[`/board${search}`]} />);

  return container;
};

const sortLabel = (container: HTMLElement): string | null => {
  const trigger = container.querySelector('[role="combobox"]');

  return trigger?.textContent ?? null;
};

const boardUrl = (container: HTMLElement): string | null =>
  container.querySelector("p")?.textContent ?? null;

describe("SelectSort", () => {
  it("reads a mixed-case sort as the canonical lower-case sort", () => {
    const container = renderBoard("?sortBy=pRiOrItY");

    expect(sortLabel(container)).toBe("Sort by priority");
  });

  it("reads an upper-case sort as the canonical lower-case sort", () => {
    const container = renderBoard("?sortBy=DATE");

    expect(sortLabel(container)).toBe("Sort by date");
  });

  it("falls back to the date sort when the sort is unknown, empty or missing", () => {
    expect(sortLabel(renderBoard("?sortBy=nope"))).toBe("Sort by date");
    expect(sortLabel(renderBoard("?sortBy="))).toBe("Sort by date");
    expect(sortLabel(renderBoard(""))).toBe("Sort by date");
  });

  it("writes the canonical lower-case sort to the URL when it is used", async () => {
    const user = userEvent.setup();
    const container = renderBoard("");
    const trigger = container.querySelector('[role="combobox"]');
    expect(trigger).not.toBeNull();

    await user.click(trigger as Element);
    await user.click(await screen.findByText("Priority", { selector: "span" }));

    expect(boardUrl(container)).toBe("/board?sortBy=priority");
  });
});
