import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { userMock1 } from "@domain/user";
import { UserContextProvider } from "@app/store/user.store";
import { ThemeProvider, Theme, Preference } from "@app/store/theme.store";
import { Header } from "./header";

const renderHeader = () => {
  const Stub = createRoutesStub([
    {
      path: "/",
      Component: () => (
        <UserContextProvider user={userMock1}>
          <ThemeProvider
            specifiedTheme={Theme.LIGHT}
            specifiedPreference={Preference.SELECTED}
          >
            <Header />
          </ThemeProvider>
        </UserContextProvider>
      ),
    },
    {
      path: "/action/set-theme",
      action: async () => null,
    },
  ]);

  render(<Stub initialEntries={["/"]} />);
};

// The shared Tooltip wraps its control in a trigger div and renders the
// bubble as the next sibling of that div
const tooltipBubbleOf = (control: HTMLElement): HTMLElement => {
  const bubble = control.parentElement?.parentElement?.lastElementChild;

  if (!bubble || bubble === control.parentElement) {
    throw new Error("the control is not wrapped in a tooltip");
  }

  return bubble as HTMLElement;
};

describe("Header", () => {
  test("keeps the tooltip bubble under its button when no placement is given", async () => {
    renderHeader();

    const githubLink = screen.getByRole("link", { name: "Go to my Github" });
    const bubble = tooltipBubbleOf(githubLink);

    expect(bubble.className).toContain("hidden");

    await userEvent.hover(githubLink);

    expect(bubble.className).toContain("flex");
    expect(bubble.textContent).toBe("Github");
    expect(bubble.className).toContain("top-full");
    expect(bubble.className).not.toContain("left-full");
  });
});
