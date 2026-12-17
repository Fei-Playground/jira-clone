import { describe, expect, test } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { projectMock1 } from "@domain/project";
import { Sidebar } from "./sidebar";

const renderSidebar = (props: { isOpen?: boolean } = {}) => {
  const submitted: Array<string | null> = [];

  const Stub = createRoutesStub([
    {
      path: "/",
      Component: () => (
        <Sidebar
          projectName={projectMock1.name}
          projectDescription={projectMock1.description || "Description"}
          projectImage={projectMock1.image || "/images/default-project.png"}
          isOpen={props.isOpen}
        />
      ),
    },
    {
      path: "/action/set-sidebar",
      action: async ({ request }) => {
        const formData = await request.formData();
        submitted.push(formData.get("isOpen") as string | null);
        return null;
      },
    },
  ]);

  render(<Stub initialEntries={["/"]} />);

  return { submitted };
};

describe("Sidebar", () => {
  test("shows the project and its links when it starts open", () => {
    renderSidebar({ isOpen: true });

    expect(screen.getByText(projectMock1.name)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Board" })).toBeTruthy();
  });

  test("keeps the links reachable when it starts collapsed", () => {
    renderSidebar({ isOpen: false });

    expect(screen.queryByText(projectMock1.name)).toBeNull();
    expect(screen.getByRole("link", { name: "Board" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Analytics" })).toBeTruthy();
  });

  test("does not link to a page that does not exist yet", () => {
    renderSidebar({ isOpen: true });

    expect(screen.queryByRole("link", { name: /Backlog/ })).toBeNull();
  });

  test("expands and saves the choice when the toggle is used", async () => {
    const { submitted } = renderSidebar({ isOpen: false });

    await userEvent.click(
      screen.getByRole("button", { name: "Expand sidebar" })
    );

    await waitFor(() => expect(submitted).toEqual(["true"]));
    expect(screen.getByText(projectMock1.name)).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Collapse sidebar" })
    ).toBeTruthy();
  });

  test("collapses and saves the choice when the toggle is used", async () => {
    const { submitted } = renderSidebar({ isOpen: true });

    await userEvent.click(
      screen.getByRole("button", { name: "Collapse sidebar" })
    );

    await waitFor(() => expect(submitted).toEqual(["false"]));
    expect(screen.queryByText(projectMock1.name)).toBeNull();
  });
});
