import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { User } from "@domain/user";
import { UserAvatarList } from "./avatar-list";

afterEach(cleanup);

// None of the users the board shows carries a presence flag, so every avatar
// the list renders has to stay exactly as it was before the online dot existed.
const users: User[] = [
  { id: "1", name: "Cher" },
  { id: "2", name: "Ada Lovelace" },
];

describe("UserAvatarList", () => {
  test("keeps the board avatars plain when no user is online", async () => {
    render(<UserAvatarList users={users} />);

    expect(await screen.findByText("CH")).toBeTruthy();
    expect(await screen.findByText("AL")).toBeTruthy();
    expect(screen.getByText("Cher")).toBeTruthy();
    expect(screen.getByText("Ada Lovelace")).toBeTruthy();
    expect(screen.queryByRole("img", { name: "Online" })).toBeNull();
    expect(screen.queryByText("Cher (online)")).toBeNull();
    expect(screen.queryByText("Ada Lovelace (online)")).toBeNull();
  });
});
