import { useNavigate, useLocation, createRoutesStub } from "react-router";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { UserContextProvider } from "@app/store/user.store";
import { usersMock } from "@domain/user";
import { projectMock1 } from "@domain/project";
import { CreateProjectPanelView } from "./create-project-panel.view";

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

const [loggedUser, ...otherUsers] = usersMock;

// A page with an "opener" button and the panel mounted as a route would be.
const Page = (): JSX.Element => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <>
      <button onClick={() => navigate("/new")}>New project</button>
      {pathname === "/new" && (
        <CreateProjectPanelView users={[loggedUser, ...otherUsers]} />
      )}
      {pathname === "/edit" && (
        <CreateProjectPanelView
          project={projectMock1}
          users={[loggedUser, ...otherUsers]}
        />
      )}
    </>
  );
};

const renderPage = (initialPath = "/") => {
  const Stub = createRoutesStub([
    { path: "*", Component: Page, action: () => null },
  ]);

  return render(
    <UserContextProvider user={loggedUser}>
      <Stub initialEntries={[initialPath]} />
    </UserContextProvider>
  );
};

describe("CreateProjectPanelView keyboard focus", () => {
  it("moves focus to the title field when the panel opens", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: "New project" }));

    const title = await screen.findByRole("textbox", { name: "Title" });
    await waitFor(() => expect(document.activeElement).toBe(title));
  });

  it("gives focus back to the control that opened the panel when it closes", async () => {
    const user = userEvent.setup();
    renderPage();

    const opener = screen.getByRole("button", { name: "New project" });
    await user.click(opener);
    const title = await screen.findByRole("textbox", { name: "Title" });
    await waitFor(() => expect(document.activeElement).toBe(title));

    await user.keyboard("{Escape}");

    // The panel navigates away 300ms after Escape
    await waitFor(
      () => {
        expect(screen.queryByRole("textbox", { name: "Title" })).toBeNull();
        expect(document.activeElement).toBe(opener);
      },
      { timeout: 3000 }
    );
  });

  it("names the panel and its fields for assistive tech", async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole("button", { name: "New project" }));

    expect(
      await screen.findByRole("dialog", { name: "Create new project" })
    ).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Description" })).toBeTruthy();
    // Avatars next to a user's name are decorative: the checkbox is the control
    expect(screen.queryAllByRole("img")).toHaveLength(0);
  });

  it("names an existing project's panel after the project and fills its fields", async () => {
    renderPage("/edit");

    expect(
      await screen.findByRole("dialog", {
        name: `Project ${projectMock1.name}`,
      })
    ).toBeTruthy();
    expect(
      (screen.getByRole("textbox", { name: "Title" }) as HTMLTextAreaElement)
        .value
    ).toBe(projectMock1.name);
    expect(
      (
        screen.getByRole("textbox", {
          name: "Description",
        }) as HTMLTextAreaElement
      ).value
    ).toBe(projectMock1.description);
  });
});
