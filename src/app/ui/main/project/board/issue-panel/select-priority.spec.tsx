import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { PriorityId } from "@domain/priority";
import { SelectPriority } from "./select-priority";

// jsdom implements neither the pointer capture methods nor scrollIntoView that
// Radix Select calls while opening, and has no ResizeObserver, so the dropdown
// cannot be driven without these stubs.
class ResizeObserverStub {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

beforeAll(() => {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.setPointerCapture = () => undefined;
  Element.prototype.releasePointerCapture = () => undefined;
  Element.prototype.scrollIntoView = () => undefined;
  vi.stubGlobal("ResizeObserver", ResizeObserverStub);
});

const unknownPriority = "urgent" as PriorityId;

describe("SelectPriority priority flag", () => {
  it("names the selected priority's flag and keeps the trigger's own name", () => {
    render(<SelectPriority initPriority="medium" />);

    const trigger = screen.getByRole("combobox", {
      name: "Open priority select",
    });

    expect(within(trigger).getByRole("img")).toHaveAccessibleName(
      "Medium priority"
    );
  });

  it("names the flag of every priority in the opened dropdown", async () => {
    const user = userEvent.setup();
    render(<SelectPriority initPriority="medium" />);

    await user.click(
      screen.getByRole("combobox", { name: "Open priority select" })
    );

    const optionFlags = screen
      .getAllByRole("option")
      .map((option) => within(option).getByRole("img"));

    expect(optionFlags).toHaveLength(3);
    expect(optionFlags[0]).toHaveAccessibleName("Low priority");
    expect(optionFlags[1]).toHaveAccessibleName("Medium priority");
    expect(optionFlags[2]).toHaveAccessibleName("High priority");
  });

  it("renames the trigger's flag after picking another priority", async () => {
    const user = userEvent.setup();
    render(<SelectPriority initPriority="low" />);

    const trigger = screen.getByRole("combobox", {
      name: "Open priority select",
    });
    expect(within(trigger).getByRole("img")).toHaveAccessibleName(
      "Low priority"
    );

    await user.click(trigger);
    await user.click(screen.getByRole("option", { name: "high" }));

    expect(within(trigger).getByRole("img")).toHaveAccessibleName(
      "High priority"
    );
  });

  it("falls back to the unknown-priority label", () => {
    render(<SelectPriority initPriority={unknownPriority} />);

    const trigger = screen.getByRole("combobox", {
      name: "Open priority select",
    });

    expect(within(trigger).getByRole("img")).toHaveAccessibleName(
      "Unknown priority"
    );
  });
});
