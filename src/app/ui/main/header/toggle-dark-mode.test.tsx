import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { beforeAll, describe, expect, it } from "vitest";
import { userMock1 } from "@domain/user";
import { UserContextProvider } from "@app/store/user.store";
import { ThemeProvider, Theme, Preference } from "@app/store/theme.store";
import { Header } from "./header";
import { ToggleDarkMode } from "./toggle-dark-mode";

const renderToggle = (
  theme: Theme,
  content: JSX.Element = <ToggleDarkMode />
) => {
  const saved: Array<{ theme: unknown; preference: unknown }> = [];
  const router = createMemoryRouter(
    [
      {
        path: "/",
        element: (
          <ThemeProvider
            specifiedTheme={theme}
            specifiedPreference={Preference.SYSTEM}
          >
            {content}
          </ThemeProvider>
        ),
      },
      {
        path: "/action/set-theme",
        action: async ({ request }) => {
          const form = await request.formData();
          saved.push({
            theme: form.get("theme"),
            preference: form.get("preference"),
          });
          return null;
        },
      },
    ],
    { initialEntries: ["/"] }
  );
  render(<RouterProvider router={router} />);
  return saved;
};

const getToggle = () => screen.getByLabelText("Toggle dark mode");
const getIcon = () => getToggle().querySelector("svg")?.innerHTML;

describe("ToggleDarkMode", () => {
  beforeAll(() => {
    // ThemeProvider listens to the system colour scheme
    window.matchMedia ??= ((query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
  });

  it("switches light -> dark, persists it through the theme cookie action, and back", async () => {
    const saved = renderToggle(Theme.LIGHT);
    expect(getToggle().getAttribute("aria-pressed")).toBe("false");
    expect(screen.queryByText("Switch to dark mode")).not.toBeNull();
    expect(screen.queryByText("Switch to light mode")).toBeNull();
    const moonIcon = getIcon();

    fireEvent.click(getToggle());
    expect(getToggle().getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByText("Switch to light mode")).not.toBeNull();
    expect(screen.queryByText("Switch to dark mode")).toBeNull();
    const sunIcon = getIcon();
    expect(sunIcon).toBeTruthy();
    expect(sunIcon).not.toBe(moonIcon);
    await waitFor(() => expect(saved).toHaveLength(1));
    expect(saved[0]).toEqual({ theme: "dark", preference: "selected" });

    fireEvent.click(getToggle());
    expect(getToggle().getAttribute("aria-pressed")).toBe("false");
    expect(getIcon()).toBe(moonIcon);
    await waitFor(() => expect(saved).toHaveLength(2));
    expect(saved[1]).toEqual({ theme: "light", preference: "selected" });
  });

  it("starts pressed when the theme is already dark and goes back to light", async () => {
    const saved = renderToggle(Theme.DARK);
    expect(getToggle().getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(getToggle());
    await waitFor(() => expect(saved).toHaveLength(1));
    expect(saved[0]).toEqual({ theme: "light", preference: "selected" });
  });

  it("treats any non-dark theme (e.g. lava) as not pressed and switches to dark", async () => {
    const saved = renderToggle(Theme.LAVA);
    expect(getToggle().getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(getToggle());
    await waitFor(() => expect(saved).toHaveLength(1));
    expect(saved[0]).toEqual({ theme: "dark", preference: "selected" });
  });

  it("is part of the header and persists the choice from there", async () => {
    const saved = renderToggle(
      Theme.LIGHT,
      <UserContextProvider user={userMock1}>
        <Header />
      </UserContextProvider>
    );

    fireEvent.click(getToggle());
    expect(getToggle().getAttribute("aria-pressed")).toBe("true");
    await waitFor(() => expect(saved).toHaveLength(1));
    expect(saved[0]).toEqual({ theme: "dark", preference: "selected" });
  });
});
