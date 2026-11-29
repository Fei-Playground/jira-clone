import { describe, expect, it } from "vitest";
import { prioritiesMock, priorityHigh, priorityLow, priorityMedium } from "./priority.mock";

describe("prioritiesMock", () => {
  it("orders the three priorities from low to high", () => {
    expect(prioritiesMock.map((priority) => priority.id)).toEqual(["low", "medium", "high"]);
    expect(prioritiesMock.map((priority) => priority.order)).toEqual([0, 1, 2]);
  });

  it("names every priority", () => {
    expect(prioritiesMock.every((priority) => priority.name.length > 0)).toBe(true);
  });
});

describe("priority aliases", () => {
  it("points at the matching entry of the list", () => {
    expect(priorityLow).toBe(prioritiesMock[0]);
    expect(priorityMedium).toBe(prioritiesMock[1]);
    expect(priorityHigh).toBe(prioritiesMock[2]);
  });
});
