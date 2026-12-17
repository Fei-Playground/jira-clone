import { describe, expect, test } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { projectMock1 } from "@domain/project";
import { ProjectView } from "./project.view";

// The view owns the sidebar and the section outlet, so it is the only place
// where a collapsed rail has to survive a move to another section
const renderProject = (props: { sidebarOpen?: boolean } = {}) => {
  const submitted: Array<string | null> = [];

  const Stub = createRoutesStub([
    {
      path: "/",
      Component: () => (
        <ProjectView
          name={projectMock1.name}
          description={projectMock1.description || "Description"}
          image={projectMock1.image || "/images/default-project.png"}
          sidebarOpen={props.sidebarOpen}
        />
      ),
      children: [
        { index: true, Component: () => <p>Board content</p> },
        { path: "analytics", Component: () => <p>Analytics content</p> },
      ],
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

const rail = (): HTMLElement => {
  const element = document.getElementById("project-sidebar");
  if (!element) throw new Error("the project sidebar is not rendered");
  return element;
};

describe("ProjectView", () => {
  test("opens the sidebar with the project details when the loader says so", () => {
    renderProject({ sidebarOpen: true });

    expect(rail().textContent).toContain(projectMock1.name);
    expect(rail().textContent).toContain(
      projectMock1.description || "Description"
    );
    expect(rail().className).toContain("w-[240px]");
    expect(
      screen.getByRole("button", { name: "Collapse sidebar" })
    ).toBeTruthy();
    expect(screen.getByText("Board content")).toBeTruthy();
  });

  test("shows the 48px rail without the project details when the loader says it is collapsed", () => {
    renderProject({ sidebarOpen: false });

    expect(rail().textContent).not.toContain(projectMock1.name);
    expect(rail().className).toContain("w-[48px]");
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeTruthy();
    expect(screen.getByText("Board content")).toBeTruthy();
  });

  test("stays collapsed while moving to another section", async () => {
    const { submitted } = renderProject({ sidebarOpen: false });

    await userEvent.click(screen.getByRole("link", { name: "Analytics" }));

    expect(await screen.findByText("Analytics content")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Analytics" })).toBeTruthy();
    expect(rail().className).toContain("w-[48px]");
    expect(rail().textContent).not.toContain(projectMock1.name);
    expect(submitted).toEqual([]);
  });

  test("collapses and saves the choice from the project page", async () => {
    const { submitted } = renderProject({ sidebarOpen: true });

    await userEvent.click(
      screen.getByRole("button", { name: "Collapse sidebar" })
    );

    expect(rail().className).toContain("w-[48px]");
    expect(rail().textContent).not.toContain(projectMock1.name);
    await waitFor(() => expect(submitted).toEqual(["false"]));
  });
});
