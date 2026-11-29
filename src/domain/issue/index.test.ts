import { describe, expect, it } from "vitest";
import * as issue from "./index";

describe("@domain/issue", () => {
  it("re-exports the module and its mocks", () => {
    expect(Object.keys(issue)).toEqual(
      expect.arrayContaining([
        "todoIssuesMock1",
        "inProgressIssuesMock1",
        "doneIssuesMock1",
        "todoIssuesMock2",
        "inProgressIssuesMock2",
        "doneIssuesMock2",
        "defaultIssuesIds",
      ])
    );
  });
});
