import { createRoutesStub } from "react-router";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { UserContextProvider } from "@app/store/user.store";
import { usersMock } from "@domain/user";
import { UserProfile } from "./user-profile";

const [loggedUser] = usersMock;

// Radix measures its content with ResizeObserver, which jsdom does not have
beforeAll(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
});

const renderProfile = (onLogout = vi.fn<(request: Request) => void>()) => {
  // One splat route, so the page stays mounted after the logout form posts
  const Stub = createRoutesStub([
    {
      path: "*",
      Component: UserProfile,
      action: async ({ request }) => {
        onLogout(request);
        return null;
      },
    },
  ]);

  render(
    <UserContextProvider user={loggedUser}>
      <Stub initialEntries={["/"]} />
    </UserContextProvider>
  );

  return { onLogout };
};

describe("UserProfile menu", () => {
  it("labels the trigger with the user's name instead of an avatar image", () => {
    renderProfile();

    const trigger = screen.getByRole("button", {
      name: "Open user menu for Daniel Serrano",
    });
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    // The avatar next to the label is decorative, so it adds no second image
    expect(screen.queryAllByRole("img")).toHaveLength(0);
  });

  it("lets keyboard users reach and activate Log out, keeping the menu mounted", async () => {
    const user = userEvent.setup();
    const { onLogout } = renderProfile();

    screen.getByRole("button", { name: /Open user menu/ }).focus();
    await user.keyboard("{Enter}");

    // Log out is a real menu item, so arrow keys can reach it
    await screen.findByRole("menu");
    await user.keyboard("{ArrowDown}");
    const logout = await screen.findByRole("menuitem", { name: "Log out" });
    await waitFor(() => expect(document.activeElement).toBe(logout));

    await user.keyboard("{Enter}");

    await waitFor(() => expect(onLogout).toHaveBeenCalledTimes(1));
    const request = onLogout.mock.calls[0][0];
    expect(request.method).toBe("POST");
    expect(new URL(request.url).pathname).toBe("/action/logout");
    // Selecting the item must not close the menu before the form is submitted
    expect(screen.queryByRole("menu")).not.toBeNull();
  });

  it("does not expose the user's name as a menu item", async () => {
    const user = userEvent.setup();
    renderProfile();

    await user.click(screen.getByRole("button", { name: /Open user menu/ }));

    await screen.findByRole("menu");
    expect(screen.getAllByRole("menuitem")).toHaveLength(1);
    // The large avatar beside the name is decorative too
    expect(screen.queryAllByRole("img")).toHaveLength(0);
    expect(screen.getByText("Daniel Serrano")).toBeTruthy();
  });
});
