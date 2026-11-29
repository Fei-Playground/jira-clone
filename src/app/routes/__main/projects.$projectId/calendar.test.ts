import { describe, expect, it, vi } from "vitest";
import type { LoaderFunctionArgs } from "react-router";
import { Project, projectMock1 } from "@domain/project";
import { loader } from "./calendar";

const db = vi.hoisted(() => ({
  getProject: vi.fn(),
}));

vi.mock("@infrastructure/db/project", () => ({
  getProject: db.getProject,
}));

/** The wrapper `json()` hands a route loader's body back in, rather than a Response. */
interface DataResult<T> {
  data: T;
  init: { status: number } | null;
}

const loadCalendar = (projectId: string): Promise<unknown> =>
  Promise.resolve(
    loader({
      request: new Request(`http://localhost/projects/${projectId}/calendar`),
      params: { projectId },
    } as unknown as LoaderFunctionArgs)
  );

describe("calendar route loader", () => {
  it("loads the project the calendar lays out and refuses one that is not there", async () => {
    db.getProject.mockResolvedValue(projectMock1);

    const response = (await loadCalendar(projectMock1.id)) as DataResult<{ project: Project }>;

    expect(response.data.project).toEqual(projectMock1);
    expect(db.getProject).toHaveBeenCalledWith(projectMock1.id);

    db.getProject.mockResolvedValue(null);

    const thrown = (await loadCalendar("missing").catch((error) => error)) as Response;

    expect(thrown.status).toBe(404);
    expect(await thrown.text()).toBe("Not Found");
  });
});
