import { describe, expectTypeOf, it } from "vitest";
import type { User } from "@domain/user";
import type { Comment, CommentId } from "./comment";

// This module only declares types, so the test pins the type contract. It is
// checked by `npm run type-check`, which reads every file under src/.
describe("Comment", () => {
  it("declares the fields the comment list and the editor read", () => {
    expectTypeOf<CommentId>().toEqualTypeOf<string>();
    expectTypeOf<Comment["id"]>().toEqualTypeOf<CommentId>();
    expectTypeOf<Comment["user"]>().toEqualTypeOf<User>();
    expectTypeOf<Comment["message"]>().toEqualTypeOf<string>();
    expectTypeOf<Comment["createdAt"]>().toEqualTypeOf<number>();
    expectTypeOf<Comment["updatedAt"]>().toEqualTypeOf<number>();
  });
});
