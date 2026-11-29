import { describe, expect, it } from "vitest";
import { projectMock1, projectMock2, projectsMock } from "./project.mock";

describe("project mocks", () => {
  it("exposes the two demo projects", () => {
    expect(projectsMock).toHaveLength(2);
    expect(projectsMock).toContain(projectMock1);
    expect(projectsMock).toContain(projectMock2);
  });

  it("gives every project a unique id, a name and a cover image", () => {
    const ids = projectsMock.map((project) => project.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(projectsMock.every((project) => project.name.length > 0)).toBe(true);
    expect(projectsMock.every((project) => project.image.length > 0)).toBe(true);
  });

  it("gives every project users and the three board columns", () => {
    expect(projectsMock.every((project) => project.users.length > 0)).toBe(true);
    expect(projectsMock.every((project) => project.categories.length === 3)).toBe(true);
  });

  it("gives every project a creation date so the list can sort it", () => {
    expect(projectsMock.every((project) => Boolean(project.createdAt))).toBe(true);
  });
});
