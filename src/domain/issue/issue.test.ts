import { describe, expectTypeOf, it } from "vitest";
import type { CategoryType } from "@domain/category";
import type { Comment } from "@domain/comment";
import type { Priority } from "@domain/priority";
import type { User } from "@domain/user";
import type { Issue, IssueId } from "./issue";

// This module only declares types, so the test pins the type contract. It is
// checked by `npm run type-check`, which reads every file under src/.
describe("Issue", () => {
  it("declares the fields the board and the issue panel read", () => {
    expectTypeOf<IssueId>().toEqualTypeOf<string>();
    expectTypeOf<Issue["name"]>().toEqualTypeOf<string>();
    expectTypeOf<Issue["description"]>().toEqualTypeOf<string | undefined>();
    expectTypeOf<Issue["categoryType"]>().toEqualTypeOf<CategoryType | undefined>();
    expectTypeOf<Issue["reporter"]>().toEqualTypeOf<User>();
    expectTypeOf<Issue["asignee"]>().toEqualTypeOf<User>();
    expectTypeOf<Issue["comments"]>().toEqualTypeOf<Comment[]>();
    expectTypeOf<Issue["priority"]>().toEqualTypeOf<Priority>();
    expectTypeOf<Issue["createdAt"]>().toEqualTypeOf<number>();
    expectTypeOf<Issue["updatedAt"]>().toEqualTypeOf<number>();
  });
});
