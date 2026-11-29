import { describe, expect, expectTypeOf, it } from "vitest";
import { projectToProjectSummary } from "./project";
import type { Project, ProjectSummary } from "./project";

const project: Project = {
  id: "jira-clone",
  name: "JIRA Clone",
  description: "Software project",
  users: [],
  categories: [],
  image: "/images/projects/1.svg",
  createdAt: 1672567200000,
  updatedAt: 1672567300000,
};

describe("projectToProjectSummary", () => {
  it("keeps the id, the name, the description, the image and the creation date", () => {
    expect(projectToProjectSummary(project)).toEqual({
      id: "jira-clone",
      name: "JIRA Clone",
      description: "Software project",
      image: "/images/projects/1.svg",
      createdAt: 1672567200000,
    });
  });

  it("drops the fields a summary does not carry", () => {
    const summary = projectToProjectSummary(project);

    expect(Object.keys(summary).sort()).toEqual([
      "createdAt",
      "description",
      "id",
      "image",
      "name",
    ]);
    expect(summary).not.toHaveProperty("users");
    expect(summary).not.toHaveProperty("categories");
    expect(summary).not.toHaveProperty("updatedAt");
  });

  it("carries an optional description and creation date through as undefined", () => {
    const summary = projectToProjectSummary({
      ...project,
      description: undefined,
      createdAt: undefined,
    });

    expect(summary.description).toBeUndefined();
    expect(summary.createdAt).toBeUndefined();
    expect("description" in summary).toBe(true);
    expect("createdAt" in summary).toBe(true);
  });

  it("is typed as a project summary", () => {
    expectTypeOf(projectToProjectSummary(project)).toEqualTypeOf<ProjectSummary>();
  });
});
