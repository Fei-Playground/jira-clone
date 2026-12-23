import { test, expect, type Page } from "@playwright/test";

/**
 * The board subscribes to the issue event stream (`board.view.tsx`) and
 * revalidates when an issue is created, changed or deleted anywhere. It skips
 * the revalidate on mount, because the categories rendered on a fresh mount
 * come from the route loader, which has already run for that render.
 *
 * These tests pin both halves of that behaviour:
 *  - a fresh mount does not refetch the board data, and
 *  - a create and a delete from another session do, so the board picks them up
 *    without a reload.
 *
 * They run serially: every session shares one server process, so the issue
 * events raised by one test would reach the boards of any other test running
 * beside it.
 */
test.describe.configure({ mode: "serial" });

const isBoardDataRequest = (rawUrl: string): boolean => {
  const url = new URL(rawUrl);
  const isDataRequest =
    url.pathname.endsWith(".data") || url.searchParams.has("_data");
  const routePath = url.pathname.replace(/\.data$/, "");

  return isDataRequest && /\/board$/.test(routePath);
};

const isIssueEventRequest = (rawUrl: string): boolean =>
  /\/board\/issue\/issue-event$/.test(new URL(rawUrl).pathname);

const login = async (page: Page): Promise<void> => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Login" }).click();
  await expect(page).toHaveURL(/\/projects$/);
};

/** The path of the first project's board, read off the projects page. */
const firstBoardPath = async (page: Page): Promise<string> => {
  await page.goto("/projects");

  const projectLink = page
    .locator('a[href^="/projects/"]:not([href="/projects/new"])')
    .first();
  await expect(projectLink).toBeVisible();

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
  const eventSourceOpened = page.waitForRequest((request) =>
    isIssueEventRequest(request.url())
  );

  await page.goto(boardPath);

  await expect(
    page.getByRole("link", { name: /^Add new .+ issue$/ }).first()
  ).toBeVisible();
  await expect(
    page
      .locator('a[href*="/board/issue/"]:not([href*="/issue/new"])')
      .first()
  ).toBeVisible();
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

const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

test("a fresh board mount does not refetch the board data", async ({ page }) => {
  await login(page);

  const boardPath = await firstBoardPath(page);
  const boardDataRequests = trackBoardDataRequests(page);

  await gotoBoard(page, boardPath);

  // One refetch per page load is expected, and it is not the board's: on a
  // session with no stored preference the root route stores the system theme
  // after mounting, and that submission revalidates the current routes.
  // Waiting for it keeps the assertion below from passing on a counter that
  // never matches anything.
  await expect.poll(() => boardDataRequests.length).toBe(1);

  // A revalidate on mount would add a second one, right where the event stream
  // was opened above: every event subscription starts as null, so no event was
  // received and the loader data is already on screen.
  await page.waitForTimeout(1500);

  expect(boardDataRequests).toHaveLength(1);
});

// Blocked: `routes/__main/projects.$projectId/board/issue/issue-event.ts` is not
// registered in `src/app/routes.ts`, so the stream URL the board subscribes to
// (`/projects/:id/board/issue/issue-event`) answers 404 and no board ever
// receives an issue event. Register the route, then drop `.fixme` here and run
// this spec again: it drives two sessions and needs no other change.
test.fixme("a create or a delete in another session refreshes the board", async ({
  browser,
}) => {
  test.setTimeout(90_000);

  const contextA = await browser.newContext();
  const contextB = await browser.newContext();
  const pageA = await contextA.newPage();
  const pageB = await contextB.newPage();

  try {
    await login(pageA);
    await login(pageB);

    const boardPathA = await firstBoardPath(pageA);
    await gotoBoard(pageA, boardPathA);

    const boardPathB = await firstBoardPath(pageB);
    await gotoBoard(pageB, boardPathB);

    // Both sessions are looking at the same board.
    expect(boardPathB).toBe(boardPathA);

    // From here on B must never reload: a reload would refresh the board by
    // itself and prove nothing about the event stream.
    const boardDataRequestsB = trackBoardDataRequests(pageB);
    const documentsB: string[] = [];
    pageB.on("request", (request) => {
      if (request.resourceType() === "document") documentsB.push(request.url());
    });

    const issueName = `Playwright cross-session issue ${Date.now()}`;

    // A creates the issue.
    await pageA.goto(`${boardPathA}/issue/new`);
    await pageA.getByPlaceholder("Write the title").fill(issueName);
    await pageA.getByRole("button", { name: "Accept changes" }).click();
    await expect(pageA).toHaveURL(new RegExp(`${escapeRegExp(boardPathA)}$`));
    await expect(issueCard(pageA, issueName)).toBeVisible();

    // B picks it up through the event stream.
    await expect(issueCard(pageB, issueName)).toBeVisible();
    await expect.poll(() => boardDataRequestsB.length).toBeGreaterThan(0);
    expect(documentsB).toHaveLength(0);
    expect(new URL(pageB.url()).pathname).toBe(boardPathB);

    const requestsAfterCreate = boardDataRequestsB.length;

    // A deletes it again, which also leaves the database as it was.
    await issueCard(pageA, issueName).click();
    await pageA
      .getByRole("button", { name: "Open delete issue dialog" })
      .click();
    await pageA.getByRole("button", { name: "Delete issue" }).click();
    await expect(pageA).toHaveURL(new RegExp(`${escapeRegExp(boardPathA)}$`));

    // B drops the card, again without a reload.
    await expect(issueCard(pageB, issueName)).toHaveCount(0);
    await expect
      .poll(() => boardDataRequestsB.length)
      .toBeGreaterThan(requestsAfterCreate);
    expect(documentsB).toHaveLength(0);
    expect(new URL(pageB.url()).pathname).toBe(boardPathB);
  } finally {
    await contextA.close();
    await contextB.close();
  }
});
