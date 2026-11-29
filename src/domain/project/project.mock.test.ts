import { describe, expect, expectTypeOf, it } from "vitest";
import { categoriesMock1, categoriesMock2 } from "@domain/category";
import { usersMock } from "@domain/user";
import { projectMock1, projectMock2, projectsMock } from "./project.mock";
import type { Project } from "./project";

describe("projectsMock", () => {
  it("holds the two project mocks", () => {
    expect(projectsMock).toHaveLength(2);
    expect(projectsMock[0]).toBe(projectMock1);
    expect(projectsMock[1]).toBe(projectMock2);
    expect(new Set(projectsMock.map((project) => project.id)).size).toBe(2);
  });

  it("gives every project a name, an image and a creation date", () => {
    for (const project of projectsMock) {
      expect(project.name.trim()).not.toBe("");
      expect(project.image.trim()).not.toBe("");
      expect(project.createdAt).toBeGreaterThan(0);
    }
  });

  it("wires the users and the categories of each project", () => {
    expect(projectMock1.users).toBe(usersMock);
    expect(projectMock1.categories).toBe(categoriesMock1);
    expect(projectMock2.users).toEqual(usersMock.slice(0, 3));
    expect(projectMock2.categories).toBe(categoriesMock2);
  });

  it("is typed as a list of projects", () => {
    expectTypeOf(projectsMock).toEqualTypeOf<Project[]>();
  });
});
