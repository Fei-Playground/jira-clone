import { describe, expect, expectTypeOf, it } from "vitest";
import { prioritiesMock, priorityHigh, priorityLow, priorityMedium } from "./priority.mock";
import type { Priority } from "./priority";

describe("prioritiesMock", () => {
  it("lists low, medium and high in order", () => {
    expect(prioritiesMock.map((priority) => priority.id)).toEqual(["low", "medium", "high"]);
    expect(prioritiesMock.map((priority) => priority.name)).toEqual(["Low", "Medium", "High"]);
    expect(prioritiesMock.map((priority) => priority.order)).toEqual([0, 1, 2]);
  });

  it("gives every priority a unique id and a name", () => {
    const ids = prioritiesMock.map((priority) => priority.id);

    expect(new Set(ids).size).toBe(ids.length);

    for (const priority of prioritiesMock) {
      expect(priority.name.trim()).not.toBe("");
    }
  });

  it("is typed as a list of priorities", () => {
    expectTypeOf(prioritiesMock).toEqualTypeOf<Priority[]>();
  });
});

describe("priorityLow, priorityMedium and priorityHigh", () => {
  it("point at the matching entries of prioritiesMock", () => {
    expect(priorityLow).toBe(prioritiesMock[0]);
    expect(priorityMedium).toBe(prioritiesMock[1]);
    expect(priorityHigh).toBe(prioritiesMock[2]);
  });
});
