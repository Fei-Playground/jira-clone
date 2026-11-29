import { describe, expectTypeOf, it } from "vitest";
import type { Priority, PriorityId } from "./priority";

// This module only declares types, so the test pins the type contract. It is
// checked by `npm run type-check`, which reads every file under src/.
describe("Priority", () => {
  it("declares the priority ids and the shape the board reads", () => {
    expectTypeOf<PriorityId>().toEqualTypeOf<"low" | "medium" | "high">();
    expectTypeOf<Priority>().toEqualTypeOf<{ id: PriorityId; name: string; order: number }>();
  });
});
