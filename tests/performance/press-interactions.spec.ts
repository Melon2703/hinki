import { expect, test, type Locator, type Page } from "@playwright/test";

const route = "/en/routes/trail-to-quiet-plateau";
const schedule = "/en/routes/tbilisi-rabati-vardzia-borjomi";

function activate(target: Locator, touch: boolean) {
  return touch ? target.tap() : target.click();
}

// Freeze the actual browser animation early enough to inspect the UI before commit.
async function hold(target: Locator) {
  await target.evaluate((control) => {
    control.addEventListener("animationstart", function pause(event) {
      if (!(event instanceof AnimationEvent) || event.animationName !== "press")
        return;
      control.removeEventListener("animationstart", pause);
      const visual = event.target as HTMLElement;
      for (const animation of visual.getAnimations()) {
        if (
          animation instanceof CSSAnimation &&
          animation.animationName === event.animationName
        )
          animation.pause();
      }
    });
  });
}

function running(target: Locator) {
  return target.locator(":scope > .press-visual.is-pressing");
}

async function paused(target: Locator) {
  await expect
    .poll(() =>
      running(target).evaluate((visual) =>
        visual
          .getAnimations()
          .some((animation) => animation.playState === "paused"),
      ),
    )
    .toBe(true);
}

async function resume(target: Locator) {
  await paused(target);
  await running(target).evaluate((visual) =>
    visual.getAnimations().forEach((animation) => animation.play()),
  );
}

function documentRequests(page: Page) {
  const paths: string[] = [];
  page.on("request", (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame())
      paths.push(new URL(request.url()).pathname);
  });
  return paths;
}

test("ordinary press scales from rest to 0.95 and back", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/en/places");
  const card = page.getByRole("link", { name: "Stone Arch", exact: true });
  await hold(card);
  await activate(card, hasTouch);
  await paused(card);
  const samples = await running(card).evaluate((element) => {
    const [animation] = element.getAnimations();
    return [0, 60, 199].map((time) => {
      animation.currentTime = time;
      return new DOMMatrix(getComputedStyle(element).transform).a;
    });
  });
  expect(samples[0]).toBeCloseTo(1, 4);
  expect(samples[1]).toBeCloseTo(0.95, 4);
  expect(samples[2]).toBeCloseTo(1, 4);
  await resume(card);
  await expect(page).toHaveURL(/\/places\/stone-arch$/);
});

test("primary tabs swap mounted artwork and scale within fixed hitboxes", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/en");
  const nav = page.locator(".capsule");
  const places = nav.getByRole("link", { name: "Places" });
  const home = nav.getByRole("link", { name: "Home" });
  await expect(places).toBeVisible();
  const bounds = await places.boundingBox();
  const artwork = places.locator(".nav-artwork");
  await expect(artwork).toHaveCSS("transform", "matrix(0.5, 0, 0, 0.5, 0, 0)");
  await expect(artwork).toHaveCSS("transition-property", "transform");
  await expect(artwork).toHaveCSS("transition-duration", "0.2s");
  await activate(places, hasTouch);
  await expect(places).toHaveAttribute("aria-current", "page");
  await expect(home).not.toHaveAttribute("aria-current", "page");
  await expect(artwork).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)");
  await expect(home.locator(".nav-artwork")).toHaveCSS(
    "transform",
    "matrix(0.5, 0, 0, 0.5, 0, 0)",
  );
  await expect(places.locator(".nav-artwork-selected")).toHaveCSS(
    "opacity",
    "1",
  );
  await expect(home.locator(".nav-artwork-idle")).toHaveCSS("opacity", "1");
  expect(await places.boundingBox()).toEqual(bounds);
  await expect(page).toHaveURL(/\/en\/places$/);
});

test("a card press scales its bookmark artwork without scaling the bookmark hitbox", async ({
  page,
  hasTouch,
}, info) => {
  await page.goto("/en/places");
  const card = page.getByRole("link", { name: "Stone Arch", exact: true });
  const bookmark = page
    .getByRole("article")
    .filter({ has: card })
    .getByRole("button", { name: "Save place" });
  const bounds = await bookmark.boundingBox();
  const icon = bookmark.locator('[data-state-artwork="idle"]');
  const before = await icon.boundingBox();
  const surface = card.locator(".press-visual");
  const resting = await surface.boundingBox();
  if (!before || !resting) throw new Error("Missing visible artwork");
  const recordFrame = async (name: string) => {
    if (info.project.name !== "android-chromium") return;
    await page.screenshot({ path: info.outputPath(name), clip: resting });
  };
  await recordFrame("bookmark-rest.png");
  await hold(card);
  await hold(bookmark);
  await activate(card, hasTouch);
  const visual = bookmark.locator(".state-artwork");
  await expect
    .poll(() =>
      visual.evaluate((element) =>
        element
          .getAnimations()
          .some((animation) => animation.playState === "paused"),
      ),
    )
    .toBe(true);
  const scale = await visual.evaluate((element) => {
    const animation = element
      .getAnimations()
      .find((candidate) => candidate.playState === "paused");
    if (!animation) throw new Error("Missing bookmark motion");
    animation.currentTime = 60;
    return new DOMMatrix(getComputedStyle(element).transform).a;
  });
  await paused(card);
  await surface.evaluate((element) => {
    const animation = element
      .getAnimations()
      .find((candidate) => candidate.playState === "paused");
    if (!animation) throw new Error("Missing card motion");
    animation.currentTime = 60;
  });
  const after = await icon.boundingBox();
  if (!after) throw new Error("Missing pressed artwork");
  const centerX = resting.x + resting.width / 2;
  const centerY = resting.y + resting.height / 2;
  expect(after.width).toBeCloseTo(before.width * 0.95, 1);
  expect(after.height).toBeCloseTo(before.height * 0.95, 1);
  expect(after.x).toBeCloseTo(centerX + (before.x - centerX) * 0.95, 1);
  expect(after.y).toBeCloseTo(centerY + (before.y - centerY) * 0.95, 1);
  expect(scale).toBeCloseTo(0.95, 4);
  expect(await bookmark.boundingBox()).toEqual(bounds);
  await recordFrame("bookmark-pressed.png");
  await resume(card);
  await expect(page).toHaveURL(/\/places\/stone-arch$/);
});

test("card and button feedback carries the painted surface with a fixed hitbox", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/en/places");
  const card = page.getByRole("link", { name: "Stone Arch", exact: true });
  async function assertPaint(control: Locator, color: string, shadow: string) {
    const bounds = await control.boundingBox();
    await hold(control);
    await activate(control, hasTouch);
    await paused(control);
    const paint = await running(control).evaluate((visual) => {
      const surface = getComputedStyle(visual);
      return [surface.backgroundColor, surface.boxShadow];
    });
    expect(paint).toEqual([color, shadow]);
    expect(await control.boundingBox()).toEqual(bounds);
    await resume(control);
  }
  await assertPaint(
    card,
    "rgb(255, 255, 255)",
    "rgb(204, 217, 239) 0px 0px 0px 1px inset",
  );
  await expect(page).toHaveURL(/\/places\/stone-arch$/);
  await page.goto(schedule);
  await assertPaint(
    page.getByRole("button", { name: "Day schedule" }),
    "rgb(237, 243, 253)",
    "none",
  );
  await expect(
    page.getByRole("dialog", { name: "Day schedule" }),
  ).toBeVisible();
});

test("catalog press holds navigation, keeps the hitbox stable and commits once", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/en/places");
  const card = page.getByRole("link", { name: "Stone Arch", exact: true });
  const initial = await card.boundingBox();
  const historyLength = await page.evaluate(() => history.length);
  const documents = documentRequests(page);

  await hold(card);
  await activate(card, hasTouch);
  await expect(running(card)).toHaveCount(1);
  const feedback = await running(card).evaluate((visual) => ({
    duration: visual
      .getAnimations()
      .find(
        (animation) =>
          animation instanceof CSSAnimation &&
          animation.animationName === "press",
      )
      ?.effect?.getTiming().duration,
  }));
  expect(feedback).toEqual({ duration: 200 });
  expect(await card.boundingBox()).toEqual(initial);
  await activate(card, hasTouch);
  await activate(card, hasTouch);
  await expect(page).toHaveURL(/\/en\/places$/);
  await resume(card);
  await expect(page).toHaveURL(/\/en\/places\/stone-arch$/);
  expect(await page.evaluate(() => history.length)).toBe(historyLength + 1);
  expect(documents).toEqual([]);
});

test("a route layout switch commits after its press and restores the chosen stop", async ({
  page,
  hasTouch,
}) => {
  await page.goto(route);
  const grid = page.getByRole("link", { name: "Grid view" });
  const detail = page.getByRole("main").filter({ has: grid });
  await detail.locator(".stop-track").evaluate((track) => {
    track.scrollLeft = (track.children[1] as HTMLElement).offsetLeft;
  });
  await expect(detail.locator(".stop-controls")).toContainText("2 / 5");
  await hold(grid);
  await activate(grid, hasTouch);
  await expect(running(grid)).toHaveCount(1);
  await expect(page.locator(".stop-grid")).toHaveCount(0);
  await resume(grid);
  await expect(page).toHaveURL(/view=grid&stop=1$/);
  await expect(page.locator(".stop-grid > article")).toHaveCount(5);
});

test("different navigation targets use the last intent while a bookmark still acts", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/en/places");
  const stone = page.getByRole("link", { name: "Stone Arch", exact: true });
  const spring = page.getByRole("link", { name: "Spring Bend", exact: true });
  const bookmark = page
    .getByRole("article")
    .filter({ has: stone })
    .getByRole("button", { name: "Save place" });
  for (const card of [stone, spring]) {
    await hold(card);
    await activate(card, hasTouch);
    await expect(running(card)).toHaveCount(1);
  }
  await activate(bookmark, hasTouch);
  await expect(bookmark).toHaveCount(0);
  await expect(
    page
      .getByRole("article")
      .filter({ has: stone })
      .getByRole("button", { name: "Remove saved place" }),
  ).toHaveAttribute("aria-pressed", "true");
  await resume(stone);
  await expect(running(stone)).toHaveCount(0);
  await expect(page).toHaveURL(/\/en\/places$/);
  await resume(spring);
  await expect(page).toHaveURL(/\/places\/spring$/);
});

test("schedule activation is immediate and cancellation clears the press", async ({
  page,
  hasTouch,
}) => {
  await page.goto(schedule);
  const open = page.getByRole("button", { name: "Day schedule" });
  const dialog = page.getByRole("dialog", { name: "Day schedule" });
  await hold(open);
  await activate(open, hasTouch);
  await expect(running(open)).toHaveCount(1);
  await paused(open);
  await running(open).evaluate((visual) =>
    visual.getAnimations().forEach((animation) => animation.cancel()),
  );
  await expect(running(open)).toHaveCount(0);
  await expect(dialog).toBeVisible();

  const close = dialog.getByRole("button", { name: "Close schedule" });
  await activate(close, hasTouch);
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
});

test("keyboard and repeated submit activation create one Quiz history entry", async ({
  page,
}) => {
  await page.goto("/en/quiz?kind=places");
  const choice = page.getByRole("radio", { name: "Quiet Plateau" });
  await choice.press("Space");
  await expect(choice).toBeChecked();
  const next = page.getByRole("button", { name: "Continue" });
  const documents = documentRequests(page);
  const historyLength = await page.evaluate(() => history.length);
  await hold(next);
  await next.press("Enter");
  await expect(running(next)).toHaveCount(1);
  await next.press("Enter");
  await next.press("Enter");
  expect(documents).toEqual([]);
  await resume(next);
  await expect(
    page.getByRole("heading", { name: "How long per place?" }),
  ).toBeVisible();
  expect(documents).toEqual([]);
  await expect(page).toHaveURL(/region=quiet-plateau/);
  expect(await page.evaluate(() => history.length)).toBe(historyLength + 1);
});

test("collection forms validate first and separate selection from commit", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/en/places/stone-arch");
  await activate(page.getByRole("button", { name: "Save place" }), hasTouch);
  await expect(
    page.getByRole("button", { name: "Remove saved place" }),
  ).toBeVisible();
  await page.goto("/en/saved?view=new");
  const next = page.getByRole("button", { name: "Continue" });
  await expect(next).toBeDisabled();
  const name = page.getByLabel("Collection name");
  await name.press("Enter");
  await expect(page).toHaveURL(/view=new$/);
  await name.fill("Press feedback trip");
  await name.evaluate((field) => field.setAttribute("pattern", "[0-9]+"));
  await activate(next, hasTouch);
  await expect(running(next)).toHaveCount(0);
  await expect(page).toHaveURL(/view=new$/);
  await name.evaluate((field) => field.removeAttribute("pattern"));
  await name.press("Enter");
  await activate(
    page.getByRole("button", { name: "Add Stone Arch" }),
    hasTouch,
  );
  const add = page.getByRole("button", { name: "Add 1 place" });
  await activate(add, hasTouch);
  await expect(
    page.getByRole("textbox", { name: "Collection name" }),
  ).toHaveValue("Press feedback trip");
  const remove = page.getByRole("button", {
    name: "Remove from collection: Stone Arch",
  });
  await activate(remove, hasTouch);
  await expect(remove).toHaveCount(0);
});

test("primary tab navigation abandons a card press and visit remains immediate", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/en/places");
  const stone = page.getByRole("link", { name: "Stone Arch", exact: true });
  const card = page.getByRole("article").filter({ has: stone });
  await activate(card.getByRole("button", { name: "Save place" }), hasTouch);
  await expect(
    card.getByRole("button", { name: "Remove saved place" }),
  ).toHaveAttribute("aria-pressed", "true");

  await hold(stone);
  await activate(stone, hasTouch);
  await paused(stone);
  const saved = page.locator(".capsule").getByRole("link", { name: "Saved" });
  await activate(saved, hasTouch);
  await expect(page).toHaveURL(/\/en\/saved$/);
  const visit = page.getByRole("button", { name: "Visited: Stone Arch" });
  await hold(visit);
  await activate(visit, hasTouch);
  await paused(visit);
  await expect(visit).toHaveAttribute("aria-pressed", "true");
  await resume(visit);
  await expect(running(visit)).toHaveCount(0);
  await expect(page).toHaveURL(/\/en\/saved$/);
});

test("external and modified link activation remain with the browser", async ({
  page,
}) => {
  await page.route("https://www.google.com/maps/**", (route) =>
    route.fulfill({ body: "Map", contentType: "text/plain" }),
  );
  await page.goto("/en/places/vardzia");
  const map = page.getByRole("link", { name: "Open in Google Maps" });
  const popupPromise = page.waitForEvent("popup");
  await map.click();
  const popup = await popupPromise;
  await expect(popup).toHaveURL(/^https:\/\/www\.google\.com\/maps\//);
  await popup.close();
  await expect(page).toHaveURL(/\/places\/vardzia$/);

  await page.goto("/en/places");
  const card = page.getByRole("link", { name: "Stone Arch", exact: true });
  const newTabPromise = page.context().waitForEvent("page");
  await card.click({
    modifiers: [process.platform === "darwin" ? "Meta" : "Control"],
  });
  const newTab = await newTabPromise;
  await expect(newTab).toHaveURL(/\/places\/stone-arch$/);
  await expect(page).toHaveURL(/\/en\/places$/);
  await expect(running(card)).toHaveCount(0);
  await newTab.close();
});

test("reduced motion commits without press animation", async ({
  page,
  hasTouch,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(schedule);
  const open = page.getByRole("button", { name: "Day schedule" });
  await open.evaluate((control) => {
    Object.assign(window, { presses: 0 });
    control.addEventListener("animationstart", (event) => {
      const state = window as typeof window & { presses: number };
      if (event instanceof AnimationEvent && event.animationName === "press")
        state.presses++;
    });
  });
  await activate(open, hasTouch);
  await expect(
    page.getByRole("dialog", { name: "Day schedule" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => (window as typeof window & { presses: number }).presses,
    ),
  ).toBe(0);
});

test("navigation stays mounted across cards, route details and browser history", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/en");
  const nav = page.locator(".capsule");
  const active = nav.locator('[aria-current="page"]');
  // The static fallback and hydrated navigation share the same initial state.
  await expect(active).toHaveAccessibleName("Home");
  await activate(page.getByRole("link", { name: /Routes Follow/ }), hasTouch);
  await expect(active).toHaveAccessibleName("Routes");
  await nav.evaluate((element) =>
    element.setAttribute("data-test-persistent", "true"),
  );
  await nav.evaluate((element) => {
    const updates: string[] = [];
    Object.assign(window, { activeTabs: updates });
    new MutationObserver(() => {
      const name = element
        .querySelector('[aria-current="page"]')
        ?.getAttribute("aria-label");
      if (name) updates.push(name);
    }).observe(element, {
      attributes: true,
      subtree: true,
      attributeFilter: ["aria-current"],
    });
  });

  await activate(
    page.locator("main").getByRole("link", { name: /Trail to Quiet Plateau/ }),
    hasTouch,
  );
  await expect(page).toHaveURL(/\/routes\/trail-to-quiet-plateau$/);
  await expect(active).toHaveAccessibleName("Routes");
  await expect(nav).toHaveAttribute("data-test-persistent", "true");
  expect(
    await active
      .locator(".nav-artwork")
      .evaluate((element) =>
        element
          .getAnimations()
          .some((animation) => animation.playState === "running"),
      ),
  ).toBe(false);
  await page.goBack();
  await expect(page).toHaveURL(/\/en\/routes$/);
  await expect(active).toHaveAccessibleName("Routes");
  await page.goForward();
  await expect(page).toHaveURL(/\/routes\/trail-to-quiet-plateau$/);
  await expect(active).toHaveAccessibleName("Routes");
  await page.goBack();
  await page.goBack();
  await expect(active).toHaveAccessibleName("Home");
  await page.goForward();
  await expect(active).toHaveAccessibleName("Routes");
  await expect(nav).toHaveAttribute("data-test-persistent", "true");
  expect(
    await page.evaluate(
      () => (window as typeof window & { activeTabs: string[] }).activeTabs,
    ),
  ).toEqual(["Home", "Routes"]);
});
