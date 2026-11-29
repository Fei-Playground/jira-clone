import { describe, expect, expectTypeOf, it } from "vitest";
import { dnull } from "./dnull";

describe("dnull", () => {
  it("turns null into undefined", () => {
    expect(dnull(null)).toBeUndefined();
  });

  it("leaves primitives and undefined untouched", () => {
    expect(dnull(undefined)).toBeUndefined();
    expect(dnull(0)).toBe(0);
    expect(dnull("")).toBe("");
    expect(dnull(false)).toBe(false);
  });

  it("leaves a value that is not a plain object untouched", () => {
    const date = new Date("2022-01-01");

    expect(dnull(date)).toBe(date);
  });

  it("treats an object without a prototype as a plain object", () => {
    const source: { description: string | null } = Object.assign(Object.create(null), {
      description: null,
    });
    const result = dnull(source);

    expect(result.description).toBeUndefined();
  });

  it("replaces the nulls of a flat object without touching the source", () => {
    const source = { id: "1", description: null };
    const result = dnull(source);

    expect(result.id).toBe("1");
    expect(result.description).toBeUndefined();
    expect(Object.keys(result)).toEqual(["id", "description"]);
    expect(source.description).toBeNull();
  });

  it("recurses into a nested object", () => {
    const result = dnull({ project: { name: "JIRA Clone", description: null } });

    expect(result.project.name).toBe("JIRA Clone");
    expect(result.project.description).toBeUndefined();
  });

  it("maps an array element by element", () => {
    const result = dnull([
      { id: "a", description: null },
      { id: "b", description: null },
    ]);

    expect(result).toHaveLength(2);
    expect(result[0].id).toBe("a");
    expect(result[0].description).toBeUndefined();
    expect(result[1].description).toBeUndefined();
  });

  it("replaces a null entry inside an array", () => {
    const result = dnull(["a", null]);

    expect(result).toHaveLength(2);
    expect(result[0]).toBe("a");
    expect(result[1]).toBeUndefined();
  });

  it("maps null to undefined in the type it returns", () => {
    const result = dnull({ description: null as string | null });

    expectTypeOf(result).toEqualTypeOf<{ description: string | undefined }>();
  });
});
