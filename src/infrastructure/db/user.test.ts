import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User as UserRow } from "@prisma/client";
import { getUser, getUsers } from "./user";

const dbMock = vi.hoisted(() => ({
  user: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
  },
}));

vi.mock("./db.server", () => ({ db: dbMock }));

const userRow: UserRow = {
  id: "user-1",
  name: "Daniel Serrano",
  image: "daniel.webp",
  color: "#dae3f9",
  createdAt: new Date("2022-01-01T10:00:00.000Z"),
  updatedAt: new Date("2022-01-02T10:00:00.000Z"),
};

const userWithoutImage: UserRow = {
  ...userRow,
  id: "user-2",
  name: "T-Rex",
  image: null,
};

beforeEach(() => {
  vi.resetAllMocks();
});

describe("getUser", () => {
  it("returns null when the user does not exist", async () => {
    dbMock.user.findUnique.mockResolvedValue(null);

    await expect(getUser("missing")).resolves.toBeNull();
  });

  it("finds the user by id", async () => {
    dbMock.user.findUnique.mockResolvedValue(userRow);

    await getUser("user-1");

    expect(dbMock.user.findUnique).toHaveBeenCalledWith({
      where: { id: "user-1" },
    });
  });

  it("returns the user with the fields the app reads", async () => {
    dbMock.user.findUnique.mockResolvedValue(userRow);

    const user = await getUser("user-1");

    expect(user).toMatchObject({
      id: "user-1",
      name: "Daniel Serrano",
      image: "daniel.webp",
      color: "#dae3f9",
    });
  });

  it("turns a missing image into undefined", async () => {
    dbMock.user.findUnique.mockResolvedValue(userWithoutImage);

    const user = await getUser("user-2");

    expect(user?.image).toBeUndefined();
  });
});

describe("getUsers", () => {
  it("returns an empty list when there is no user", async () => {
    dbMock.user.findMany.mockResolvedValue([]);

    await expect(getUsers()).resolves.toEqual([]);
  });

  it("lists the users by name", async () => {
    dbMock.user.findMany.mockResolvedValue([userRow, userWithoutImage]);

    await getUsers();

    expect(dbMock.user.findMany).toHaveBeenCalledWith({
      orderBy: { name: "asc" },
    });
  });

  it("maps every row to a domain user", async () => {
    dbMock.user.findMany.mockResolvedValue([userRow, userWithoutImage]);

    const users = await getUsers();

    expect(users).toMatchObject([
      { id: "user-1", name: "Daniel Serrano", image: "daniel.webp" },
      { id: "user-2", name: "T-Rex" },
    ]);
    expect(users[1].image).toBeUndefined();
  });
});
