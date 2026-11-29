import { describe, expect, it } from "vitest";
import { projectToProjectSummary } from "./project";
import { projectMock1 } from "./project.mock";

describe("projectToProjectSummary", () => {
  it("keeps the fields the projects list shows", () => {
    expect(projectToProjectSummary(projectMock1)).toEqual({
      id: projectMock1.id,
      name: projectMock1.name,
      description: projectMock1.description,
      image: projectMock1.image,
      createdAt: projectMock1.createdAt,
    });
  });

  it("leaves the members and the board categories behind", () => {
    const summary = projectToProjectSummary(projectMock1);

    expect(summary).not.toHaveProperty("users");
    expect(summary).not.toHaveProperty("categories");
    expect(summary).not.toHaveProperty("updatedAt");
  });

  it("keeps a missing description as undefined", () => {
    const summary = projectToProjectSummary({
      ...projectMock1,
      description: undefined,
    });

    expect(summary.description).toBeUndefined();
  });
});
