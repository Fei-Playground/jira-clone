import { test, expect, type Page } from "@playwright/test";

/**
 * The board (`src/app/ui/main/project/board/board.view.tsx`) subscribes to the
 * issue event stream and revalidates when an issue is created, changed or
 * deleted anywhere. It skips the revalidate on mount, because the categories it
 * renders come from the route loader (`board.tsx`), which has already run for
 * that render.
 *
 * Pinned here:
 *  - a fresh mount does not refetch the board data, and
 *  - a create, a delete and an update made in another session reach the board
 *    while it stays mounted, without a reload.
 *
 * `src/app/routes.ts` does not register
 * `routes/__main/projects.$projectId/board/issue/issue-event.ts`, so the stream
 * URL the board subscribes to answers 404 on this branch and the server half of
 * the behaviour cannot be driven end to end yet. The cross-session tests
 * therefore serve the stream from the test (`serveIssueStream` below) and send
 * the frames the board's subscriptions listen for. Everything else is real: two
 * browser sessions, the login, the create/update/delete actions, the database,
 * and the board's loader refetch.
 *
 * The tests run serially: every session shares one server process, so an issue
 * event raised by one test would reach the boards of any other test running
 * beside it.
 */
test.describe.configure({ mode: "serial", timeout: 180_000 });

// A dev server compiles routes and client modules as they are first requested,
// which can take longer than the default 5s on a cold start.
const SLOW = { timeout: 30_000 };

const isBoardDataRequest = (rawUrl: string): boolean => {
  const url = new URL(rawUrl);
  const isDataRequest = url.pathname.endsWith(".data") || url.searchParams.has("_data");
  const routePath = url.pathname.replace(/\.data$/, "");

  return isDataRequest && /\/board$/.test(routePath);
};

const isIssueEventRequest = (rawUrl: string): boolean =>
  /\/board\/issue\/issue-event$/.test(new URL(rawUrl).pathname);

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Submits the login form once, resolving false when it did not land on the
 * projects page.
 *
 * The user select is filled in by the client, so until the page has hydrated
 * the form posts an empty user and lands back on the login page. A dev server
 * whose dependency cache is cold also reloads the page once while it optimizes,
 * which cancels an in-flight login. Both are why `login` gives it a second try.
 */
const tryLogin = async (page: Page): Promise<boolean> => {
  await page.waitForFunction(
    () => {
      const field = document.querySelector<HTMLSelectElement>('select[name="user"]');
      return Boolean(field && field.value);
    },
    undefined,
    { timeout: 60_000 }
  );

  await page.getByRole("button", { name: "Login" }).click();

  try {
    await page.waitForURL(/\/projects$/, { timeout: 15_000 });
    return true;
  } catch {
    return false;
  }
};

/**
 * Logs in and gives the session an explicit theme.
 *
 * The theme matters here: with no stored preference the root route submits the
 * system theme after every mount, and that submission revalidates the routes of
 * the page it ran in — a board data request that has nothing to do with the
 * board. This is the action the header's theme selector calls, with
 * `preference=selected`, which is the state the root route skips.
 */
const login = async (page: Page): Promise<void> => {
  await page.goto("/login");

  if (!(await tryLogin(page))) await tryLogin(page);
  await expect(page).toHaveURL(/\/projects$/, SLOW);

  await page.request.post("/action/set-theme", {
    form: { theme: "light", preference: "selected" },
  });
};

/** The path of the first project's board, read off the projects page. */
const firstBoardPath = async (page: Page): Promise<string> => {
  await page.goto("/projects");

  const projectLink = page.locator('a[href^="/projects/"]:not([href="/projects/new"])').first();
  await expect(projectLink).toBeVisible(SLOW);

  const href = await projectLink.getAttribute("href");

  if (!href) throw new Error("No project link on the projects page");

  return `${href}/board`;
};

/**
 * Opens a board and resolves once it has mounted in the browser. The event
 * stream is opened by a client-side effect of the board, so its request is the
 * signal that the board's effects have run — and therefore that a mount-time
 * revalidate, if there were one, would already have gone out.
 */
const gotoBoard = async (page: Page, boardPath: string): Promise<void> => {
  const eventSourceOpened = page.waitForRequest((request) => isIssueEventRequest(request.url()), {
    timeout: 60_000,
  });

  await page.goto(boardPath);

  await expect(page.getByRole("link", { name: /^Add new .+ issue$/ }).first()).toBeVisible(SLOW);
  await expect(
    page.locator('a[href*="/board/issue/"]:not([href*="/issue/new"])').first()
  ).toBeVisible(SLOW);
  await eventSourceOpened;
};

/** The board's card for one issue, by the title it shows. */
const issueCard = (page: Page, name: string) =>
  page.locator('a[href*="/board/issue/"]:not([href*="/issue/new"])', {
    hasText: name,
  });

/** Records, from the moment it is called, the board data requests a page makes. */
const trackBoardDataRequests = (page: Page): string[] => {
  const requests: string[] = [];

  page.on("request", (request) => {
    if (isBoardDataRequest(request.url())) requests.push(request.url());
  });

  return requests;
};

/** Records, from the moment it is called, the documents a page loads. */
const trackDocumentRequests = (page: Page): string[] => {
  const documents: string[] = [];

  page.on("request", (request) => {
    if (request.resourceType() === "document") documents.push(request.url());
  });

  return documents;
};

interface IssueStream {
  /** Sends one event frame to the board, which reads it as the board does. */
  send: (event: string) => void;
  stop: () => void;
}

/**
 * Serves the board's event stream from inside the test, standing in for the
 * route that is not registered on this branch. The frame passed to `send` is
 * written to every (re)connection, because the board opens one subscription per
 * event type: the one listening for that event acts on it and the others ignore
 * it.
 */
const serveIssueStream = async (page: Page): Promise<IssueStream> => {
  let currentEvent: string | null = null;

  await page.route("**/board/issue/issue-event", async (route) => {
    const frame = currentEvent ? `event: ${currentEvent}\ndata: 1\n\n` : "";

    await route.fulfill({
      status: 200,
      headers: {
        "content-type": "text/event-stream",
        "cache-control": "no-cache",
      },
      body: `retry: 250\n\n${frame}`,
    });
  });

  return {
    send: (event: string): void => {
      currentEvent = event;
    },
    stop: (): void => {
      currentEvent = null;
    },
  };
};

/** Creates an issue from the board, the way the board's own panel does. */
const createIssue = async (page: Page, boardPath: string, name: string): Promise<void> => {
  await page.goto(`${boardPath}/issue/new`);
  await page.getByPlaceholder("Write the title").fill(name);
  await page.getByRole("button", { name: "Accept changes" }).click();
  await expect(page).toHaveURL(new RegExp(`${escapeRegExp(boardPath)}$`));
  await expect(issueCard(page, name)).toBeVisible();
};

/** Deletes an issue through its panel's confirmation dialog. */
const deleteIssue = async (page: Page, boardPath: string, name: string): Promise<void> => {
  await issueCard(page, name).click();
  await page.getByRole("button", { name: "Open delete issue dialog" }).click();
  await page.getByRole("button", { name: "Delete issue" }).click();
  await expect(page).toHaveURL(new RegExp(`${escapeRegExp(boardPath)}$`));
  await expect(issueCard(page, name)).toHaveCount(0);
};

test("a fresh board mount does not refetch the board data", async ({ page }) => {
  await login(page);

  const boardPath = await firstBoardPath(page);
  const boardDataRequests = trackBoardDataRequests(page);

  await gotoBoard(page, boardPath);

  // A revalidate on mount would go out right where the event stream was opened
  // above: every subscription starts as null, so no event was received and the
  // loader data is already on screen. The session has an explicit theme, so
  // nothing else in the app revalidates the board behind this one.
  await page.waitForTimeout(1500);

  expect(boardDataRequests).toHaveLength(0);
});

test("a create or a delete in another session refreshes the board", async ({
  browser,
  baseURL,
}) => {
  const contextA = await browser.newContext({ baseURL });
  const contextB = await browser.newContext({ baseURL });
  const pageA = await contextA.newPage();
  const pageB = await contextB.newPage();

  try {
    await login(pageA);
    await login(pageB);

    const boardPath = await firstBoardPath(pageA);
    expect(await firstBoardPath(pageB)).toBe(boardPath);

    await gotoBoard(pageA, boardPath);

    const streamB = await serveIssueStream(pageB);
    await gotoBoard(pageB, boardPath);

    // From here on B must never reload: a reload would refresh the board by
    // itself and prove nothing about the event stream.
    const boardDataRequestsB = trackBoardDataRequests(pageB);
    const documentsB = trackDocumentRequests(pageB);

    const issueName = `Playwright cross-session issue ${Date.now()}`;

    // A creates the issue.
    await createIssue(pageA, boardPath, issueName);

    // B does not show it until the server says an issue was created.
    await expect(issueCard(pageB, issueName)).toHaveCount(0);

    const requestsBeforeCreateEvent = boardDataRequestsB.length;
    streamB.send("issue-created");

    await expect(issueCard(pageB, issueName)).toBeVisible({ timeout: 20_000 });
    await expect
      .poll(() => boardDataRequestsB.length, { timeout: 20_000 })
      .toBeGreaterThan(requestsBeforeCreateEvent);
    streamB.stop();

    expect(documentsB).toHaveLength(0);
    expect(new URL(pageB.url()).pathname).toBe(boardPath);

    // A deletes it again, which also leaves the database as it was.
    await deleteIssue(pageA, boardPath, issueName);

    // B still shows the card: only the stream can tell it the issue is gone.
    await expect(issueCard(pageB, issueName)).toBeVisible();

    const requestsBeforeDeleteEvent = boardDataRequestsB.length;
    streamB.send("issue-deleted");

    await expect(issueCard(pageB, issueName)).toHaveCount(0, {
      timeout: 20_000,
    });
    await expect
      .poll(() => boardDataRequestsB.length, { timeout: 20_000 })
      .toBeGreaterThan(requestsBeforeDeleteEvent);
    streamB.stop();

    expect(documentsB).toHaveLength(0);
    expect(new URL(pageB.url()).pathname).toBe(boardPath);
  } finally {
    await contextA.close();
    await contextB.close();
  }
});

test("an update in another session refreshes the board", async ({ browser, baseURL }) => {
  const contextA = await browser.newContext({ baseURL });
  const contextB = await browser.newContext({ baseURL });
  const pageA = await contextA.newPage();
  const pageB = await contextB.newPage();

  try {
    await login(pageA);
    await login(pageB);

    const boardPath = await firstBoardPath(pageA);
    const issueName = `Playwright cross-session rename ${Date.now()}`;
    // Deliberately not a superset of the old name: the card is matched by text.
    const renamedIssue = `Playwright cross-session renamed ${Date.now()}`;

    await gotoBoard(pageA, boardPath);

    // A leaves the issue on the board, so both sessions start with it.
    await createIssue(pageA, boardPath, issueName);
    await gotoBoard(pageA, boardPath);

    const streamB = await serveIssueStream(pageB);
    await gotoBoard(pageB, boardPath);
    await expect(issueCard(pageB, issueName)).toBeVisible();

    const boardDataRequestsB = trackBoardDataRequests(pageB);
    const documentsB = trackDocumentRequests(pageB);

    // A renames the issue through its panel.
    await issueCard(pageA, issueName).click();
    const title = pageA.getByPlaceholder("Write the title");
    await expect(title).toHaveValue(issueName);
    await title.fill(renamedIssue);
    await pageA.getByRole("button", { name: "Accept changes" }).click();
    await expect(pageA).toHaveURL(new RegExp(`${escapeRegExp(boardPath)}$`));
    await expect(issueCard(pageA, renamedIssue)).toBeVisible();

    // B still shows the old name until the server says an issue changed.
    await expect(issueCard(pageB, issueName)).toBeVisible();

    const requestsBeforeChangeEvent = boardDataRequestsB.length;
    streamB.send("issue-changed");

    await expect(issueCard(pageB, renamedIssue)).toBeVisible({
      timeout: 20_000,
    });
    await expect(issueCard(pageB, issueName)).toHaveCount(0);
    await expect
      .poll(() => boardDataRequestsB.length, { timeout: 20_000 })
      .toBeGreaterThan(requestsBeforeChangeEvent);
    streamB.stop();

    expect(documentsB).toHaveLength(0);
    expect(new URL(pageB.url()).pathname).toBe(boardPath);

    // Put the database back as it was.
    await deleteIssue(pageA, boardPath, renamedIssue);
  } finally {
    await contextA.close();
    await contextB.close();
  }
});
