// @vitest-environment node
import { describe, expect, test } from "vitest";
import { action } from "./set-sidebar";
import { getSidebarSession } from "@app/session-storage/sidebar-storage.server";

type ActionArgs = Parameters<typeof action>[0];

// React Router's `data` helper returns the response init, not a Response yet
const setCookieOf = (response: unknown): string | undefined => {
  if (response instanceof Response) {
    return response.headers.get("Set-Cookie") ?? undefined;
  }

  const init = (response as { init?: { headers?: Record<string, string> } }).init;
  return init?.headers?.["Set-Cookie"];
};

const requestWith = (cookie?: string): Request =>
  new Request("http://localhost/action/set-sidebar", {
    headers: cookie ? { Cookie: cookie } : undefined,
  });

const saveIsOpen = async (isOpen: boolean, cookie?: string) => {
  const formData = new FormData();
  formData.set("isOpen", String(isOpen));

  const request = new Request("http://localhost/action/set-sidebar", {
    method: "POST",
    body: formData,
    headers: cookie ? { Cookie: cookie } : undefined,
  });

  const response = await action({ request } as ActionArgs);
  const setCookie = setCookieOf(response);
  if (!setCookie) throw new Error("the action did not save the choice");
  return setCookie.split(";")[0];
};

const readIsOpen = async (cookie?: string) => {
  const session = await getSidebarSession(requestWith(cookie));
  return session.getIsOpen();
};

describe("sidebar session", () => {
  test("is open when the visitor has not chosen yet", async () => {
    expect(await readIsOpen()).toBeUndefined();
  });

  test("remembers a collapsed sidebar after a reload", async () => {
    const cookie = await saveIsOpen(false);
    expect(await readIsOpen(cookie)).toBe(false);
  });

  test("remembers an expanded sidebar after a reload", async () => {
    const cookie = await saveIsOpen(false);
    const expanded = await saveIsOpen(true, cookie);
    expect(await readIsOpen(expanded)).toBe(true);
  });

  test("keeps the last choice when the request carries it", async () => {
    const cookie = await saveIsOpen(true);
    expect(await readIsOpen(cookie)).toBe(true);
  });
});
