import { describe, expect, it } from "vitest";
import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { ProjectView } from "./project.view";

const renderProject = (entry: string) => {
  const Stub = createRoutesStub([
    {
      path: "/projects/:projectId",
      Component: () => <ProjectView name="Project 1" image="" />,
      children: [
        { path: "board/issue/:issueId", Component: () => <p>Board panel</p> },
        {
          path: "calendar/issue/:issueId",
          Component: () => <p>Calendar panel</p>,
        },
      ],
    },
  ]);

  return render(<Stub initialEntries={[entry]} />);
};

describe("ProjectView section", () => {
  it("names the calendar section and links to it, with the issue panel open over it", () => {
    renderProject("/projects/project-1/calendar/issue/issue-1?month=2027-05");

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Calendar"
    );
    expect(screen.getByRole("link", { name: /Calendar/ })).toHaveAttribute(
      "href",
      "/projects/project-1/calendar"
    );
  });

  it("keeps naming the board with the issue panel open over it", () => {
    renderProject("/projects/project-1/board/issue/issue-1?sortBy=dueDate");

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Board"
    );
  });
});
