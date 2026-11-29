import { describe, expect, it } from "vitest";
import { projectToProjectSummary } from "./project";
import { projectMock1 } from "./project.mock";

describe("projectToProjectSummary", () => {
  it("keeps only the fields the project list needs", () => {
    const summary = projectToProjectSummary(projectMock1);

    expect(summary).toEqual({
      id: projectMock1.id,
      name: projectMock1.name,
      description: projectMock1.description,
      image: projectMock1.image,
      createdAt: projectMock1.createdAt,
    });
  });

  it("drops the users and the board columns", () => {
    const summary = projectToProjectSummary(projectMock1);

    expect(summary).not.toHaveProperty("users");
    expect(summary).not.toHaveProperty("categories");
  });

  it("returns a new object and keeps a missing description missing", () => {
    const summary = projectToProjectSummary({ ...projectMock1, description: undefined });

    expect(summary).not.toBe(projectMock1);
    expect(summary.description).toBeUndefined();
  });
});
