import { describe, expect, it } from "vitest";
import * as project from "./index";

describe("@domain/project", () => {
  it("re-exports the module and its mocks", () => {
    expect(Object.keys(project)).toEqual(
      expect.arrayContaining([
        "projectToProjectSummary",
        "projectMock1",
        "projectMock2",
        "projectsMock",
      ])
    );
  });
});
