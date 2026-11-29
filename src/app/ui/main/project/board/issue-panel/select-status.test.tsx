import "@testing-library/jest-dom/vitest";
import { render, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CategoryType } from "@domain/category";
import { projectMock1 } from "@domain/project";
import { ProjectContextProvider } from "@app/ui/main/project";
import { SelectStatus } from "./select-status";

const renderChip = (initStatus: CategoryType): HTMLElement => {
  const { container } = render(
    <ProjectContextProvider project={projectMock1}>
      <SelectStatus initStatus={initStatus} />
    </ProjectContextProvider>
  );

  return within(container).getByLabelText("Open status select");
};

describe("SelectStatus", () => {
  it("paints each status chip with its own theme colour and keeps no colour the theme never declared", () => {
    const todoChip = renderChip("TODO");
    const inProgressChip = renderChip("IN_PROGRESS");
    const doneChip = renderChip("DONE");

    expect(todoChip).toHaveClass("!text-font-inverse");
    expect(todoChip).toHaveClass("!bg-background-accent-grey-bolder");
    expect(inProgressChip).toHaveClass("!bg-background-accent-blue-bolder");
    expect(doneChip).toHaveClass("!bg-background-accent-green-bolder");

    // A chip only ever carries the colour of the status it shows.
    expect(todoChip).not.toHaveClass("!bg-background-accent-blue-bolder");
    expect(todoChip).not.toHaveClass("!bg-background-accent-green-bolder");
    expect(inProgressChip).not.toHaveClass("!bg-background-accent-grey-bolder");
    expect(doneChip).not.toHaveClass("!bg-background-accent-grey-bolder");

    // Hovering must not paint a background token the theme never declares.
    for (const chip of [todoChip, inProgressChip, doneChip]) {
      expect(chip.className).not.toMatch(/hover:bg-background-accent/);
    }
  });
});
