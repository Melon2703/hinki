import { expect, test, type Locator, type Page } from "@playwright/test";

const route = "/en/routes/trail-to-quiet-plateau";

async function point(target: Locator) {
  const box = await target.boundingBox();
  if (!box) throw new Error("Expected a visible tap target");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

function nav(page: Page, name: string) {
  return page.locator(".capsule").getByRole("link", { name, exact: true });
}

function noReloads(page: Page) {
  const navigations: string[] = [];
  page.on("request", (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) {
      navigations.push(new URL(request.url()).pathname);
    }
  });
  return () => expect(navigations).toEqual([]);
}

test("the primary navigation receives hits at the center of each icon", async ({
  page,
}) => {
  await page.goto("/en");
  for (const name of ["Home", "Routes", "Places", "Quiz", "Saved"]) {
    const hit = await nav(page, name).evaluate((anchor) => {
      const r = anchor.getBoundingClientRect();
      return anchor.contains(
        document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
      );
    });
    expect(hit, `Hit target for ${name}`).toBe(true);
  }
});

test("the Routes title receives the tap on a short screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 560 });
  await page.goto("/en");
  const heading = page.getByRole("heading", { name: "Routes", exact: true });
  const hit = await heading.evaluate((title) => {
    const r = title.getBoundingClientRect();
    const target = document.elementFromPoint(
      r.x + r.width / 2,
      r.y + r.height / 2,
    );
    return target?.closest("a") === title.closest("a");
  });
  expect(hit, "The fixed capsule must not take the card heading's tap").toBe(
    true,
  );
});

test("rapid taps on different navbar controls settle on the last destination", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/en");
  const check = noReloads(page);
  const places = await point(nav(page, "Places"));
  const saved = await point(nav(page, "Saved"));
  const clickAt = (p: { x: number; y: number }) =>
    hasTouch ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y);
  await clickAt(places);
  await clickAt(saved);
  await expect(page).toHaveURL(/\/en\/saved$/);
  await expect(nav(page, "Saved")).toHaveAttribute("aria-current", "page");
  check();
});

test("repeated switch taps create one history entry and Back/Forward restores it", async ({
  page,
  hasTouch,
  browserName,
}) => {
  await page.goto(route);
  const check = noReloads(page);
  const initialLength = await page.evaluate(() => history.length);
  await page.setViewportSize({ width: 320, height: 560 });
  const track = page.locator(".stop-track:not([aria-hidden])");
  await expect(track).toBeVisible();
  if (browserName === "webkit") {
    // Mobile WebKit cannot synthesize a wheel event in Playwright.
    await page.getByRole("button", { name: "Next stop" }).press("Enter");
  } else {
    const bounds = await track.boundingBox();
    if (!bounds) throw new Error("The carousel should be visible");
    const x = bounds.x + bounds.width * 0.8;
    const y = bounds.y + 70;
    if (hasTouch) {
      const client = await page.context().newCDPSession(page);
      await client.send("Input.synthesizeScrollGesture", {
        x,
        y,
        xDistance: -bounds.width * 0.7,
        speed: 400,
        preventFling: true,
        gestureSourceType: "touch",
      });
    } else {
      await page.mouse.move(x, y);
      await page.mouse.wheel(bounds.width, 0);
    }
  }
  await expect(page.locator(".stop-controls")).toContainText("2 / 5");
  await page.setViewportSize({ width: 560, height: 320 });
  await expect
    .poll(() =>
      track.evaluate((element) =>
        Math.abs(
          element.scrollLeft - (element.children[1] as HTMLElement).offsetLeft,
        ),
      ),
    )
    .toBeLessThanOrEqual(1);
  await expect(page.locator(".stop-controls")).toContainText("2 / 5");

  const switcher = page.getByRole("link", { name: "Grid view" });
  await switcher.scrollIntoViewIfNeeded();
  const { x, y } = await point(switcher);
  for (let i = 0; i < 3; i++) {
    if (hasTouch) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
  }
  await expect(page).toHaveURL(/view=grid&stop=1$/);
  await expect(page.locator("html")).not.toHaveAttribute(
    "data-route-transition",
    /./,
  );
  expect(await page.evaluate(() => history.length)).toBe(initialLength + 1);
  await page.goBack();
  await expect(page.getByRole("link", { name: "Grid view" })).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`${route}$`));
  await expect(page.locator(".stop-controls")).toContainText("2 / 5");
  await page.goForward();
  await expect(page.getByRole("link", { name: "Carousel view" })).toBeVisible();
  await expect(page).toHaveURL(/view=grid&stop=1$/);
  check();
});

test("a cancelled native touch does not click through to place details", async ({
  page,
  browserName,
  hasTouch,
}) => {
  test.skip(
    browserName !== "chromium" || !hasTouch,
    "Native touchCancel injection is available in the Chromium touch profile",
  );
  await page.goto("/en/places");
  const check = noReloads(page);
  const card = page.getByRole("link", { name: "Stone Arch", exact: true });
  const cdp = await page.context().newCDPSession(page);
  await page.evaluate(() => {
    const events: string[] = [];
    for (const type of [
      "pointerdown",
      "pointercancel",
      "touchcancel",
      "click",
    ]) {
      document.addEventListener(type, () => events.push(type), {
        capture: true,
        passive: true,
      });
    }
    Object.assign(window, { cancellationEvents: events });
  });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [await point(card)],
  });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchCancel",
    touchPoints: [],
  });
  // Leave enough time to expose a queued replay after the 200 ms press motion.
  await page.waitForTimeout(350);
  const events = await page.evaluate(
    () =>
      (window as typeof window & { cancellationEvents: string[] })
        .cancellationEvents,
  );
  expect(events).toEqual(
    expect.arrayContaining(["pointerdown", "pointercancel", "touchcancel"]),
  );
  expect(events).not.toContain("click");
  await expect(page).toHaveURL(/\/en\/places$/);
  await card.tap();
  await expect(page).toHaveURL(/\/en\/places\/stone-arch$/);
  check();
});

test("reduced motion keeps the grid functional without a View Transition", async ({
  page,
  hasTouch,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(route);
  const check = noReloads(page);
  await page.evaluate(() => {
    const root = document.documentElement;
    const record: number[] = [];
    new MutationObserver((changes) => record.push(changes.length)).observe(
      root,
      {
        attributeFilter: ["data-route-transition"],
      },
    );
    Object.assign(window, { transitionChanges: record });
  });
  const switcher = page.getByRole("link", { name: "Grid view" });
  if (hasTouch) await switcher.tap();
  else await switcher.click();
  await expect(page.locator(".stop-grid > article")).toHaveCount(5);
  expect(
    await page.evaluate(
      () =>
        (window as typeof window & { transitionChanges: number[] })
          .transitionChanges,
    ),
  ).toEqual([]);
  check();
});
