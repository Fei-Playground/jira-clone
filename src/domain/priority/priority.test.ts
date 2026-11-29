import { describe, expect, expectTypeOf, it } from "vitest";
import type { Priority, PriorityId } from "./priority";

describe("Priority", () => {
  it("carries an id, a name and the order it is shown in", () => {
    const priority: Priority = { id: "low", name: "Low", order: 0 };

    expect(priority.name).toBe("Low");
    expect(priority.order).toBe(0);
    expectTypeOf(priority.id).toEqualTypeOf<PriorityId>();
    expectTypeOf(priority.name).toEqualTypeOf<string>();
    expectTypeOf(priority.order).toEqualTypeOf<number>();
  });
});
