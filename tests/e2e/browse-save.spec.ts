import { expect, test } from "@playwright/test";

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

test("the catalog includes the reviewed itinerary and returns 404 for unknown entries", async ({
  page,
  request,
}) => {
  await page.goto("/en/places");
  await expect(page.locator("article")).toHaveCount(13);
  await page.goto("/en/routes");
  await expect(page.locator("article")).toHaveCount(3);
  expect((await request.get("/en/places/missing-place")).status()).toBe(404);
  expect((await request.get("/en/routes/missing-route")).status()).toBe(404);
});

test("catalog cards keep distinct photo and text roles", async ({ page }) => {
  for (const { section, photoHeight, titleLineHeight } of [
    { section: "places", photoHeight: "106px", titleLineHeight: "24px" },
    { section: "routes", photoHeight: "154px", titleLineHeight: "30px" },
  ]) {
    await page.goto(`/en/${section}`);
    const card = page.locator(".catalog-list article").first();
    await expect(card.locator(".scenery")).toHaveCSS("height", photoHeight);
    await expect(card.locator(".card-copy")).toHaveCSS("min-height", "80px");
    await expect(card.locator(".card-copy")).toHaveCSS("gap", "4px");
    await expect(card.locator("h2")).toHaveCSS("line-height", titleLineHeight);
    await expect(card.locator(".card-copy p")).toHaveCSS("font-weight", "500");
  }
});

test("a guest can browse, return to a stop, save, reload and remove a bookmark", async ({
  page,
}) => {
  await page.goto("/en/routes");
  await page.getByRole("link", { name: /Trail to Quiet Plateau/ }).click();
  await expect(page.locator(".stop-track")).toBeVisible();
  await expect(page.getByText("View place", { exact: true })).toHaveCount(5);
  await page.getByRole("button", { name: "Next stop" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".stop-controls")).toContainText("2 / 5");
  await page.getByRole("link", { name: "Spring Bend" }).click();
  await expect(page).toHaveURL(/\/places\/spring\?/);
  await expect(
    page.getByRole("heading", { name: "Spring Bend" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Save place" }).click();
  await expect(
    page.getByRole("button", { name: "Remove saved place" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(/view=carousel&stop=1$/);
  await expect(page.locator(".stop-controls")).toContainText("2 / 5");
  await page.getByRole("link", { name: "Grid view" }).click();
  await expect(page.locator(".stop-grid > article")).toHaveCount(5);
  await page.getByRole("link", { name: "Stone Arch" }).click();
  await expect(page).toHaveURL(/\/places\/stone-arch\?/);
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(/view=grid&stop=0$/);
  await page.getByRole("link", { name: "Saved", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/saved$/);
  await page.reload();
  await expect(page.getByRole("link", { name: "Spring Bend" })).toBeVisible();
  await page.getByRole("button", { name: "Remove saved place" }).click();
  await expect(page.getByText("Nothing saved yet")).toBeVisible();
});

test("switching route views preserves the current carousel stop", async ({
  page,
}) => {
  await page.goto("/en/routes/trail-to-quiet-plateau");
  const route = page.getByRole("main").filter({
    has: page.getByRole("link", { name: /^(Grid|Carousel) view$/ }),
  });
  const track = route.locator(".stop-track");
  const summary = route.getByText("5 stops · On foot · 100 min at the stops");
  await expect(summary).toBeVisible();
  await expect(
    track.locator(".bookmark-button > .press-visual").first(),
  ).toHaveCSS("background-color", "rgb(237, 243, 253)");
  await track.evaluate((element) => {
    const third = element.children[2] as HTMLElement;
    element.scrollLeft = third.offsetLeft;
  });
  await expect(page.locator(".stop-controls")).toContainText("3 / 5");

  await page.getByRole("link", { name: "Grid view" }).click();
  await expect(page).toHaveURL(/view=grid&stop=2$/);
  await expect(summary).toBeVisible();
  await expect(
    page.locator(".stop-grid .bookmark-button > .press-visual").first(),
  ).toHaveCSS("background-color", "rgb(237, 243, 253)");

  await page.getByRole("link", { name: "Carousel view" }).click();
  await expect(page).toHaveURL(/view=carousel&stop=2$/);
  await expect(summary).toBeVisible();
  await expect(page.locator(".stop-controls")).toContainText("3 / 5");
  await expect(
    track.getByRole("link", { name: "Quiet Plateau" }),
  ).toBeInViewport();
  await page.goBack();
  await expect(page.getByRole("link", { name: "Carousel view" })).toBeVisible();
});

test("reduced motion switches route views directly", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/routes/trail-to-quiet-plateau?stop=2");
  await page.getByRole("link", { name: "Grid view" }).click();
  await expect(page).toHaveURL(/view=grid&stop=2$/);
  await expect(page.locator(".stop-grid > article")).toHaveCount(5);
});

test("failed writes do not report a successful save", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage full", "QuotaExceededError");
    };
  });
  await page.goto("/en/places/stone-arch");
  await page.getByRole("button", { name: "Save place" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "Couldn’t access saves",
  );
  await expect(
    page.getByRole("button", { name: "Save place" }),
  ).toHaveAttribute("aria-pressed", "false");
});

test("the flower and all three actions stay attached to the sheet and dock beside the title", async ({
  page,
}) => {
  await page.goto("/en/places/stone-arch?from=saved");
  const back = page.getByRole("link", { name: "Back" });
  const bookmark = page.getByRole("button", { name: "Save place" });
  const visited = page.getByRole("button", { name: "Visited", exact: true });
  const sheet = page.locator(".place-sheet").filter({ has: visited });
  const flower = sheet.locator(".flower-clip");
  const title = sheet.getByRole("heading", { level: 1 });
  const box = async (selector: typeof flower) =>
    (await selector.boundingBox())!;

  await expect(flower).toHaveCSS("overflow", "hidden");
  const originalBack = await box(back);
  expect((await box(flower)).y).toBe((await box(sheet)).y);
  expect(originalBack.x).toBe(29);
  const initialSheet = await box(sheet);
  for (const action of [back, visited, bookmark]) {
    const rect = await box(action);
    expect(rect.y + rect.height / 2).toBeCloseTo(initialSheet.y);
  }
  const center = await box(visited);
  expect(center.x + center.width / 2).toBeCloseTo(
    initialSheet.x + initialSheet.width / 2,
  );
  await expect(back.locator(".press-visual")).toHaveCSS(
    "background-color",
    "rgb(237, 243, 253)",
  );
  await expect(bookmark).toHaveCSS("border-top-width", "0px");

  await page.evaluate(() => window.scrollTo(0, 280));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(280);
  expect((await box(back)).x).toBe(originalBack.x);
  expect((await box(back)).y).toBe(originalBack.y - 280);

  await page.evaluate(() => window.scrollTo(0, 310));
  await expect
    .poll(async () => {
      const [backRect, visitRect, bookmarkRect, titleRect] = await Promise.all([
        box(back),
        box(visited),
        box(bookmark),
        box(title),
      ]);
      const center = titleRect.y + titleRect.height / 2;
      return Math.max(
        Math.abs(backRect.y + backRect.height / 2 - center),
        Math.abs(visitRect.y + visitRect.height / 2 - center),
        Math.abs(bookmarkRect.y + bookmarkRect.height / 2 - center),
      );
    })
    .toBeLessThan(1);
  expect((await box(back)).x).toBeGreaterThanOrEqual(
    (await box(title)).x + (await box(title)).width,
  );

  expect((await box(back)).x).toBeLessThan((await box(visited)).x);
  expect((await box(visited)).x).toBeLessThan((await box(bookmark)).x);
  expect(await page.evaluate(() => window.scrollY)).toBe(310);
  expect((await box(flower)).y).toBe((await box(sheet)).y);

  await expect(bookmark.locator('[data-state-artwork="idle"]')).toHaveAttribute(
    "src",
    "/mimi/bookmark-hero.svg",
  );
  await bookmark.click();
  const saved = page.getByRole("button", { name: "Remove saved place" });
  await expect(saved.locator('[data-state-artwork="marked"]')).toHaveAttribute(
    "src",
    "/mimi/bookmark-hero-saved.svg",
  );
  await expect(saved).toHaveAttribute("aria-pressed", "true");
});

test("Olya's places show localized practical guides and map links", async ({
  page,
}) => {
  const places = [
    [
      "akhaltsikhe-castle",
      "If you have 90 minutes",
      "Как уложиться в 90 минут",
    ],
    [
      "vardzia",
      "The time that matters is last admission",
      "Уточните время последнего входа",
    ],
    [
      "borjomi-ekaterine-spring",
      "A plan for the 20:00 stop",
      "Как спланировать остановку в 20:00",
    ],
  ];
  for (const [id, en, ru] of places) {
    for (const [locale, heading, map] of [
      ["en", en, "Open in Google Maps"],
      ["ru", ru, "Открыть в Google Maps"],
    ]) {
      await page.goto(`/${locale}/places/${id}`);
      await expect(page.getByRole("heading", { name: heading })).toBeVisible();
      await expect(page.getByRole("link", { name: map })).toHaveAttribute(
        "href",
        /^https:\/\/www\.google\.com\/maps\/search\//,
      );
    }
  }
});

test("the route schedule opens over navigation as a scrollable half-screen dialog", async ({
  page,
}) => {
  await page.goto("/en/routes/tbilisi-rabati-vardzia-borjomi");
  const trigger = page.getByRole("button", { name: "Day schedule" });
  const route = page.getByRole("main").filter({ has: trigger });
  await expect(
    route.getByText("Nature and local culture · Packed day"),
  ).toBeVisible();
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Day schedule" });
  await expect(dialog).toBeVisible();
  const close = dialog.getByRole("button", { name: "Close schedule" });
  await expect(close).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(close).toHaveCSS("outline-style", "none");
  await expect(dialog).toHaveCSS("height", "422px");
  await expect(dialog.getByRole("listitem")).toHaveCount(11);
  await dialog.getByText("Return to Tbilisi").scrollIntoViewIfNeeded();
  await expect(dialog.getByText("Return to Tbilisi")).toBeInViewport();
  await expect
    .poll(() =>
      page.locator(".capsule").evaluate((navbar) => {
        const bounds = navbar.getBoundingClientRect();
        const top = document.elementFromPoint(
          bounds.x + bounds.width / 2,
          bounds.y + bounds.height / 2,
        );
        return Boolean(top?.closest("dialog:modal"));
      }),
    )
    .toBe(true);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await close.click();
  await expect(dialog).not.toBeVisible();
});

test("route cards show only stop count, departure and total duration", async ({
  page,
}) => {
  await page.goto("/en/routes");
  const card = page
    .getByRole("article")
    .filter({ hasText: "Rabati, Vardzia and Borjomi from Tbilisi" });
  await expect(card.locator("p")).toHaveText([
    "3 stops · From Tbilisi · 15 hr 30 min",
  ]);
  await page.goto("/ru/places/vardzia");
  for (const paragraph of await page
    .locator(".place-description, .detail-sections p")
    .allTextContents()) {
    expect(paragraph.trim()).not.toMatch(/\.$/);
  }
});
