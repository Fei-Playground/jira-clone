// @vitest-environment node
import { describe, expect, it } from "vitest";
import { projectToProjectSummary } from "./project";
import { projectMock1, projectMock2, projectsMock } from "./project.mock";

describe("projects: projectToProjectSummary", () => {
  it("keeps only the summary fields", () => {
    const summary = projectToProjectSummary(projectMock1);

    expect(summary).toEqual({
      id: projectMock1.id,
      name: projectMock1.name,
      description: projectMock1.description,
      image: projectMock1.image,
      createdAt: projectMock1.createdAt,
    });
    expect(summary).not.toHaveProperty("users");
    expect(summary).not.toHaveProperty("categories");
    expect(summary).not.toHaveProperty("updatedAt");
  });

  it("does not mutate the project", () => {
    const before = structuredClone(projectMock2);
    projectToProjectSummary(projectMock2);
    expect(projectMock2).toEqual(before);
  });

  it("handles a project without optional fields", () => {
    const summary = projectToProjectSummary({
      id: "p1",
      name: "Bare project",
      users: [],
      categories: [],
      image: "/images/default-project.png",
    });

    expect(summary).toEqual({
      id: "p1",
      name: "Bare project",
      description: undefined,
      image: "/images/default-project.png",
      createdAt: undefined,
    });
  });
});

describe("projects: mocks", () => {
  it("has unique ids", () => {
    const ids = projectsMock.map((project) => project.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives every project the three board categories in order", () => {
    for (const project of projectsMock) {
      expect(project.categories.map((category) => category.type)).toEqual([
        "TODO",
        "IN_PROGRESS",
        "DONE",
      ]);
      expect(project.categories.map((category) => category.order)).toEqual([0, 1, 2]);
    }
  });

  it("has at least one member per project", () => {
    for (const project of projectsMock) {
      expect(project.users.length).toBeGreaterThan(0);
    }
  });
});
