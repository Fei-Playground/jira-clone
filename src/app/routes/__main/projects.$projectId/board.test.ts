import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LoaderFunctionArgs } from "react-router";
import { projectMock1 } from "@domain/project";
import type { Project } from "@domain/project";
import { getProject } from "@infrastructure/db/project";
import { loader } from "./board";

vi.mock("@infrastructure/db/project", () => ({ getProject: vi.fn() }));
vi.mock("@infrastructure/db/issue", () => ({ updateIssueCategory: vi.fn() }));

const getProjectMock = vi.mocked(getProject);

const BOARD_URL = "http://localhost/projects/jira-clone/board";

// The route returns what `json()` builds, which the framework turns into a response.
type LoaderResult = {
  data: { project: Project };
};

const runLoader = async (search: string): Promise<LoaderResult> => {
  getProjectMock.mockResolvedValue(projectMock1);

  return (await loader({
    request: new Request(`${BOARD_URL}${search}`),
    params: { projectId: "jira-clone" },
  } as unknown as LoaderFunctionArgs)) as unknown as LoaderResult;
};

const sortedBy = (): unknown => getProjectMock.mock.calls[0]?.[1];

describe("board loader", () => {
  beforeEach(() => {
    getProjectMock.mockClear();
  });

  it("asks for the issues sorted by the canonical sort of a mixed-case URL", async () => {
    const result = await runLoader("?sortBy=pRiOrItY");

    expect(getProjectMock).toHaveBeenCalledTimes(1);
    expect(getProjectMock.mock.calls[0]?.[0]).toBe("jira-clone");
    expect(sortedBy()).toEqual({ sortIssuesBy: "priority" });
    expect(result.data.project).toEqual(projectMock1);
  });

  it("asks for the issues sorted by the canonical sort of an upper-case URL", async () => {
    await runLoader("?sortBy=PRIORITY");

    expect(sortedBy()).toEqual({ sortIssuesBy: "priority" });
  });

  it("keeps the date sort when it is asked for in another letter case", async () => {
    await runLoader("?sortBy=Date");

    expect(sortedBy()).toEqual({ sortIssuesBy: "date" });
  });

  it("falls back to the date sort when the sort is unknown, empty or missing", async () => {
    for (const search of ["?sortBy=nope", "?sortBy=", ""]) {
      getProjectMock.mockClear();

      const result = await runLoader(search);

      expect(sortedBy()).toEqual({ sortIssuesBy: "date" });
      expect(result.data.project).toEqual(projectMock1);
    }
  });
});
