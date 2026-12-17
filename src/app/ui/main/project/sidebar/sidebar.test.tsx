import { describe, expect, test } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRoutesStub } from "react-router";
import { projectMock1 } from "@domain/project";
import { Sidebar } from "./sidebar";

const projectProps = {
  projectName: projectMock1.name,
  projectDescription: projectMock1.description || "Description",
  projectImage: projectMock1.image || "/images/default-project.png",
};

type RenderOptions = { isOpen?: boolean; insideProject?: boolean };

// `insideProject` mounts the sidebar under a project url, the way the app
// does, so a submit aimed at a page-local route cannot find its action
const renderSidebar = (props: RenderOptions = {}) => {
  const submitted: Array<string | null> = [];

  const Stub = createRoutesStub([
    {
      path: props.insideProject ? "/projects/:projectId/board" : "/",
      Component: () => <Sidebar {...projectProps} isOpen={props.isOpen} />,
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

  render(
    <Stub
      initialEntries={[
        props.insideProject ? "/projects/jira-clone/board" : "/",
      ]}
    />
  );

  return { submitted };
};

// The shared Tooltip wraps its control in a plain trigger div and renders the
// bubble as the next sibling of that div (the nav wraps the control directly
// when no tooltip is shown)
const tooltipOf = (control: HTMLElement): HTMLElement | null => {
  const trigger = control.parentElement;

  if (!trigger || trigger.tagName !== "DIV" || trigger.className) return null;

  const bubble = trigger.nextElementSibling;
  return bubble instanceof HTMLElement ? bubble : null;
};

const tooltipBubbleOf = (control: HTMLElement): HTMLElement => {
  const bubble = tooltipOf(control);

  if (!bubble) throw new Error("the control is not wrapped in a tooltip");

  return bubble;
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

  test("starts open for a visitor who has not chosen yet", () => {
    renderSidebar();

    expect(screen.getByText(projectMock1.name)).toBeTruthy();
    expect(
      screen
        .getByRole("button", { name: "Collapse sidebar" })
        .getAttribute("aria-expanded")
    ).toBe("true");
  });

  test("collapses to a 48px rail inside the 60px column and expands to 252px", async () => {
    renderSidebar({ isOpen: true });

    const rail = document.getElementById("project-sidebar") as HTMLElement;
    const column = rail.parentElement as HTMLElement;

    expect(column.className).toContain("w-[252px]");
    expect(rail.className).toContain("w-[240px]");

    await userEvent.click(
      screen.getByRole("button", { name: "Collapse sidebar" })
    );

    expect(column.className).toContain("w-[60px]");
    expect(rail.className).toContain("w-[48px]");
    expect(
      screen
        .getByRole("button", { name: "Expand sidebar" })
        .getAttribute("aria-expanded")
    ).toBe("false");
  });

  test("shows the page name in a tooltip beside the rail on hover", async () => {
    renderSidebar({ isOpen: false });

    const boardLink = screen.getByRole("link", { name: "Board" });
    const bubble = tooltipBubbleOf(boardLink);

    expect(bubble.className).toContain("hidden");

    await userEvent.hover(boardLink);

    expect(bubble.className).toContain("flex");
    expect(bubble.className).not.toContain("hidden");
    expect(bubble.textContent).toBe("Board");
    // beside the icon, not under it, where the rail would cut it off
    expect(bubble.className).toContain("left-full");
    expect(bubble.className).not.toContain("top-full");
  });

  test("keeps the shown tooltip from taking the click of the item below it", async () => {
    renderSidebar({ isOpen: false });

    const analyticsLink = screen.getByRole("link", { name: "Analytics" });
    const bubble = tooltipBubbleOf(analyticsLink);

    await userEvent.hover(analyticsLink);

    expect(bubble.className).toContain("flex");
    expect(bubble.className).toContain("pointer-events-none");
  });

  test("keeps its text labels and shows no tooltip while the sidebar is open", async () => {
    renderSidebar({ isOpen: true });

    const boardLink = screen.getByRole("link", { name: "Board" });

    expect(tooltipOf(boardLink)).toBeNull();
    expect(screen.getAllByText("Board")).toHaveLength(1);

    await userEvent.hover(boardLink);

    expect(tooltipOf(boardLink)).toBeNull();
    expect(screen.getAllByText("Board")).toHaveLength(1);
  });

  test("saves the choice from a project page instead of a page-local route", async () => {
    const { submitted } = renderSidebar({
      isOpen: true,
      insideProject: true,
    });

    await userEvent.click(
      screen.getByRole("button", { name: "Collapse sidebar" })
    );

    await waitFor(() => expect(submitted).toEqual(["false"]));
  });
});
