import "@testing-library/jest-dom/vitest";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SelectPriority } from "./select-priority";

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
});
