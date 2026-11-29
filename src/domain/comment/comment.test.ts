import { describe, expect, expectTypeOf, it } from "vitest";
import type { Comment, CommentId } from "./comment";

describe("Comment", () => {
  const comment: Comment = {
    id: "92149ee5-0459-4286-8323-1542e1295154",
    user: { id: "1c6855bf-9a0f-4a45-9641-7b7c7855c570", name: "Daniel Serrano" },
    message: "Depending on the user, some features are restricted.",
    createdAt: 1642500000000,
    updatedAt: 1642500000000,
  };

  it("carries the id, the user, the message and both timestamps", () => {
    expect(comment.id).toBe("92149ee5-0459-4286-8323-1542e1295154");
    expect(comment.user.name).toBe("Daniel Serrano");
    expect(comment.message).not.toBe("");
    expect(comment.createdAt).toBe(1642500000000);
  });

  it("types the id as a CommentId and the timestamps as numbers", () => {
    expectTypeOf(comment.id).toEqualTypeOf<CommentId>();
    expectTypeOf(comment.message).toEqualTypeOf<string>();
    expectTypeOf(comment.createdAt).toEqualTypeOf<number>();
    expectTypeOf(comment.updatedAt).toEqualTypeOf<number>();
  });
});
