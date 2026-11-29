import { describe, expect, it } from "vitest";
import { usersMock } from "@domain/user";
import {
  commentMock1,
  commentMock2,
  commentMock3,
  commentMock4,
  commentMock5,
} from "./comment.mock";

const commentMocks = [commentMock1, commentMock2, commentMock3, commentMock4, commentMock5];

describe("comment mocks", () => {
  it("gives every comment its own id and a message", () => {
    const ids = commentMocks.map((comment) => comment.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(commentMocks.every((comment) => comment.message.trim().length > 0)).toBe(true);
  });

  it("attributes every comment to one of the seeded users", () => {
    const userIds = new Set(usersMock.map((user) => user.id));

    expect(commentMocks.every((comment) => userIds.has(comment.user.id))).toBe(true);
  });

  it("stamps every comment", () => {
    expect(commentMocks.every((comment) => comment.createdAt > 0 && comment.updatedAt > 0)).toBe(
      true
    );
  });
});
