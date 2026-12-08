import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { UserAvatar } from "./user-avatar";

afterEach(cleanup);

const cases: Array<[string, string]> = [
  ["Cher", "CH"],
  ["Ada Lovelace", "AL"],
  ["Ada  Lovelace", "AL"],
];

describe("UserAvatar", () => {
  for (const [name, initials] of cases) {
    test(`shows "${initials}" for "${name}"`, async () => {
      render(<UserAvatar name={name} />);

      // The fallback mounts on a timeout, so wait for its text.
      expect(await screen.findByText(initials)).toBeTruthy();
    });
  }
});
