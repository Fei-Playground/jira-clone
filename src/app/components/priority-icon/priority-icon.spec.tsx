import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PriorityId } from "@domain/priority";
import { PriorityIcon } from "./priority-icon";

const unknownPriority = "urgent" as PriorityId;

describe("PriorityIcon flag accessible name", () => {
  it.each([
    ["low", "Low priority"],
    ["medium", "Medium priority"],
    ["high", "High priority"],
  ] as const)("names the %s flag %s", (priority, label) => {
    render(<PriorityIcon priority={priority} />);

    expect(screen.getByRole("img")).toHaveAccessibleName(label);
  });

  it("exposes the flag as the only image, so it is announced once", () => {
    render(<PriorityIcon priority="medium" />);

    expect(screen.getAllByRole("img")).toHaveLength(1);
  });

  it("falls back to the unknown-priority label", () => {
    render(<PriorityIcon priority={unknownPriority} />);

    expect(screen.getByRole("img")).toHaveAccessibleName("Unknown priority");
  });
});
