import "@testing-library/jest-dom/vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it } from "vitest";
import { createRoutesStub } from "react-router";
import type { ReactElement } from "react";
import { MdDarkMode, MdLightMode } from "react-icons/md";
import { userMock1 } from "@domain/user";
import { UserContextProvider } from "@app/store/user.store";
import {
  Preference,
  Theme,
  ThemeProvider,
  useTheme,
} from "@app/store/theme.store";
import { Header } from "./header";

// jsdom does not implement matchMedia, which the theme provider subscribes to.
beforeAll(() => {
  Object.defineProperty(window, "matchMedia", {
    value: (query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
    configurable: true,
    writable: true,
  });
});

const ThemeProbe = (): JSX.Element => {
  const { theme, preference } = useTheme();

  return <span data-testid="theme">{`${theme} ${preference}`}</span>;
};

const renderHeader = (theme: Theme = Theme.LIGHT) => {
  const savedThemes: FormData[] = [];
  const Stub = createRoutesStub([
    {
      path: "/",
      Component: () => (
        <UserContextProvider user={userMock1}>
          <ThemeProvider
            specifiedTheme={theme}
            specifiedPreference={Preference.SELECTED}
          >
            <>
              <Header />
              <ThemeProbe />
            </>
          </ThemeProvider>
        </UserContextProvider>
      ),
    },
    {
      path: "/action/set-theme",
      action: async ({ request }) => {
        savedThemes.push(await request.formData());
        return null;
      },
    },
  ]);

  render(<Stub initialEntries={["/"]} />);

  return { savedThemes };
};

const iconHtml = (icon: ReactElement): string => {
  const { container } = render(icon);

  return container.querySelector("svg")?.outerHTML ?? "";
};

describe("dark mode toggle", () => {
  it("switches the app between light and dark and saves the choice", async () => {
    const user = userEvent.setup();
    const lightIcon = iconHtml(<MdLightMode size={24} />);
    const darkIcon = iconHtml(<MdDarkMode size={24} />);
    const { savedThemes } = renderHeader();

    const toggle = screen.getByRole("button", { name: "Switch to dark mode" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(toggle.querySelector("svg")?.outerHTML).toBe(lightIcon);
    expect(screen.getByTestId("theme")).toHaveTextContent("light selected");

    await user.click(toggle);

    expect(screen.getByTestId("theme")).toHaveTextContent("dark selected");
    const darkToggle = screen.getByRole("button", {
      name: "Switch to light mode",
    });
    expect(darkToggle).toHaveAttribute("aria-pressed", "true");
    expect(darkToggle.querySelector("svg")?.outerHTML).toBe(darkIcon);
    await waitFor(() => expect(savedThemes).toHaveLength(1));
    expect(savedThemes[0].get("theme")).toBe("dark");
    expect(savedThemes[0].get("preference")).toBe("selected");

    await user.click(darkToggle);

    expect(screen.getByTestId("theme")).toHaveTextContent("light selected");
    expect(
      screen.getByRole("button", { name: "Switch to dark mode" })
    ).toHaveAttribute("aria-pressed", "false");
    await waitFor(() => expect(savedThemes).toHaveLength(2));
    expect(savedThemes[1].get("theme")).toBe("light");
  });

  it("starts on the light toggle when the saved theme is dark", async () => {
    const user = userEvent.setup();
    const lightIcon = iconHtml(<MdLightMode size={24} />);
    const { savedThemes } = renderHeader(Theme.DARK);

    const toggle = screen.getByRole("button", { name: "Switch to light mode" });
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("theme")).toHaveTextContent("dark selected");

    await user.click(toggle);

    expect(screen.getByTestId("theme")).toHaveTextContent("light selected");
    const lightToggle = screen.getByRole("button", {
      name: "Switch to dark mode",
    });
    expect(lightToggle).toHaveAttribute("aria-pressed", "false");
    expect(lightToggle.querySelector("svg")?.outerHTML).toBe(lightIcon);
    await waitFor(() => expect(savedThemes).toHaveLength(1));
    expect(savedThemes[0].get("theme")).toBe("light");
    expect(savedThemes[0].get("preference")).toBe("selected");
  });
});
