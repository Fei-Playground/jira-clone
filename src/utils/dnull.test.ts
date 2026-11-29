import { describe, expect, it } from "vitest";
import { dnull } from "./dnull";

describe("dnull", () => {
  it("turns null into undefined", () => {
    expect(dnull(null)).toBeUndefined();
  });

  it("leaves primitives untouched", () => {
    expect(dnull("JIRA Clone")).toBe("JIRA Clone");
    expect(dnull(42)).toBe(42);
    expect(dnull(true)).toBe(true);
    expect(dnull(undefined)).toBeUndefined();
  });

  it("turns null values inside an object into undefined", () => {
    const result = dnull({ name: "JIRA Clone", description: null });

    expect(result.name).toBe("JIRA Clone");
    expect(result.description).toBeUndefined();
    expect(Object.keys(result)).toEqual(["name", "description"]);
  });

  it("walks nested objects and arrays", () => {
    const result = dnull({
      project: { id: "jira-clone", image: null },
      issues: [{ name: null }, { name: "Add dark mode" }],
    });

    expect(result.project.id).toBe("jira-clone");
    expect(result.project.image).toBeUndefined();
    expect(result.issues[0].name).toBeUndefined();
    expect(result.issues[1].name).toBe("Add dark mode");
  });

  it("maps arrays element by element", () => {
    expect(dnull([1, null, 2])).toEqual([1, undefined, 2]);
  });

  it("does not mutate the source", () => {
    const source = { name: "JIRA Clone", description: null };

    dnull(source);

    expect(source.description).toBeNull();
  });

  it("leaves non-plain objects such as Date as they are", () => {
    const date = new Date("2022-01-18");

    expect(dnull(date)).toBe(date);
  });
});
