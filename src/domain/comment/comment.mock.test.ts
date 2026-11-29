import { describe, expect, expectTypeOf, it } from "vitest";
import {
  commentMock1,
  commentMock2,
  commentMock3,
  commentMock4,
  commentMock5,
} from "./comment.mock";
import type { Comment } from "./comment";

const comments: Comment[] = [commentMock1, commentMock2, commentMock3, commentMock4, commentMock5];

describe("comment mocks", () => {
  it("gives every comment a unique id, a message and an author", () => {
    const ids = comments.map((comment) => comment.id);

    expect(new Set(ids).size).toBe(ids.length);

    for (const comment of comments) {
      expect(comment.message.trim()).not.toBe("");
      expect(comment.user.name.trim()).not.toBe("");
    }
  });

  it("gives every comment a creation date that is not in the future", () => {
    for (const comment of comments) {
      expect(comment.createdAt).toBeGreaterThan(0);
      expect(comment.createdAt).toBeLessThanOrEqual(Date.now());
      expect(comment.updatedAt).toBeGreaterThanOrEqual(comment.createdAt);
    }
  });

  it("is typed as a list of comments", () => {
    expectTypeOf(comments).toEqualTypeOf<Comment[]>();
  });
});
