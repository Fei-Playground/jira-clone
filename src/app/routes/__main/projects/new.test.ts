// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ActionFunctionArgs } from "react-router";

vi.mock("@infrastructure/db/project", () => ({
  createProject: vi.fn(),
}));
vi.mock("@infrastructure/db/user", () => ({
  getUsers: vi.fn(),
}));

import { createProject } from "@infrastructure/db/project";
import { action } from "./new";

const USER_ID = "1c6855bf-9a0f-4a45-9641-7b7c7855c570";

const submitName = async (name: string): Promise<unknown> => {
  const body = new URLSearchParams({
    _action: "upsert",
    title: name,
    description: "x",
  });
  body.append("user", USER_ID);

  return action({
    request: new Request("http://localhost/projects/new", {
      method: "POST",
      body,
    }),
    params: {},
    context: {},
  } as unknown as ActionFunctionArgs);
};

interface DataWithStatus {
  type: "DataWithResponseInit";
  data: unknown;
  init: { status?: number } | null;
}

/** A route's `json(data, { status })` result, read as the router would serve it. */
const readErrorResponse = (result: unknown): { status: number; body: unknown } => {
  const json = result as Partial<DataWithStatus>;

  if (json?.type !== "DataWithResponseInit") {
    throw new Error(`expected a json() response, got ${String(result)}`);
  }

  return { status: json.init?.status ?? 200, body: json.data };
};

const asRedirect = (result: unknown): Response => {
  if (!(result instanceof Response)) {
    throw new Error(`expected a redirect Response, got ${String(result)}`);
  }

  return result;
};

const expectNameRequired = async (name: string): Promise<void> => {
  const { status, body } = readErrorResponse(await submitName(name));

  expect(status).toBe(400);
  expect(body).toEqual({ errors: { name: "Name is required" } });
  expect(createProject).not.toHaveBeenCalled();
};

describe("create project action, name validation", () => {
  beforeEach(() => {
    vi.mocked(createProject).mockReset();
  });

  it("answers 400 and creates no project when the name is a single tab", async () => {
    await expectNameRequired("\t");
  });

  it("answers 400 and creates no project when the name is a single newline", async () => {
    await expectNameRequired("\n");
  });

  it("answers 400 and creates no project when the name is only spaces", async () => {
    await expectNameRequired("   ");
  });

  it("creates the project and redirects to the projects list when the name has a visible character", async () => {
    const response = asRedirect(await submitName("My project"));

    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe("/projects");
    expect(createProject).toHaveBeenCalledTimes(1);
    expect(createProject).toHaveBeenCalledWith(
      expect.objectContaining({ name: "My project", userIds: [USER_ID] })
    );
  });
});
