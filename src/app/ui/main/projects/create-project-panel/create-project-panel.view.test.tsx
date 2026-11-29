import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it } from "vitest";
import { createRoutesStub } from "react-router";
import { projectMock1 } from "@domain/project";
import { usersMock, userMock1 } from "@domain/user";
import { UserContextProvider } from "@app/store/user.store";
import { CreateProjectPanelView } from "./create-project-panel.view";

// jsdom has no ResizeObserver, and the panel's user checkboxes measure with it.
class ResizeObserverStub {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

beforeAll(() => {
  globalThis.ResizeObserver =
    ResizeObserverStub as unknown as typeof ResizeObserver;
});

const renderPanel = (): void => {
  const Stub = createRoutesStub([
    {
      path: "/",
      Component: () => (
        <UserContextProvider user={userMock1}>
          <CreateProjectPanelView project={projectMock1} users={usersMock} />
        </UserContextProvider>
      ),
      // Never settles, so the panel stays in its submitting state.
      action: () => new Promise<Response>(() => {}),
    },
  ]);

  render(<Stub />);
};

describe("CreateProjectPanelView", () => {
  it("shows the loading spinner in the current text colour while submitting", async () => {
    renderPanel();

    // The panel's own "Shift + S to accept" shortcut posts through its fetcher.
    const user = userEvent.setup();
    await user.keyboard("{Shift>}s{/Shift}");

    const submitButton = screen.getByRole("button", { name: "Accept changes" });
    expect(submitButton).toHaveTextContent("Submmiting");

    const spinner = submitButton.querySelector("svg");
    if (!spinner) {
      throw new Error("The submitting button should render the spinner");
    }

    // The spinner takes the colour of the text it sits in, so it follows the
    // theme instead of the class the Tailwind config never declared.
    expect(spinner).toHaveClass("text-current");
    expect(spinner).not.toHaveClass("fill-grey-600");

    const [track, head] = Array.from(
      spinner.querySelectorAll("path")
    ) as SVGPathElement[];

    expect(track).toHaveAttribute("fill", "currentColor");
    expect(track).toHaveAttribute("opacity", "0.3");
    expect(head).toHaveAttribute("fill", "currentColor");
  });
});
