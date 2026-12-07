import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("a new collection is saved only after adding places", async ({ page }) => {
  await page.goto("/en/saved");
  await page.getByRole("link", { name: "Collections" }).click();
  await expect(
    page.getByRole("heading", { name: "Save a place first" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "New collection" })).toHaveCount(
    0,
  );

  await page.goto("/en/places/stone-arch");
  await page.getByRole("button", { name: "Save place" }).click();
  await page.goto("/en/saved");
  await page.getByRole("link", { name: "Collections" }).click();
  await page.getByRole("link", { name: "New collection" }).click();
  await expect(page.getByRole("button", { name: "Continue" })).toBeDisabled();
  await page
    .getByRole("textbox", { name: "Collection name", exact: true })
    .fill("Weekend in Georgia");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(
    page.getByRole("heading", { name: "Add saved places" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Add Stone Arch" }).click();
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "No collections yet" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("link", { name: /^Weekend in Georgia/ }),
  ).toHaveCount(0);
});

test("guests can add saved places in batches, drag to reorder and reload", async ({
  page,
}) => {
  for (const id of ["stone-arch", "quiet-plateau", "spring"]) {
    await page.goto(`/en/places/${id}`);
    await page.getByRole("button", { name: "Save place" }).click();
    await expect(
      page.getByRole("button", { name: "Remove saved place" }),
    ).toBeVisible();
  }
  await page.goto("/en/saved?view=collections");
  await page.getByRole("link", { name: "New collection" }).click();
  await page
    .getByRole("textbox", { name: "Collection name", exact: true })
    .fill("Weekend in Georgia");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Add Stone Arch" }).click();
  await page.getByRole("button", { name: "Add 1 place", exact: true }).click();
  await page.getByRole("link", { name: "Add saved places" }).click();
  await expect(
    page.getByRole("button", { name: "Add Stone Arch" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Add Quiet Plateau" }).click();
  await page.getByRole("button", { name: "Add Spring Bend" }).click();
  await page.getByRole("button", { name: "Add 2 places", exact: true }).click();

  const rows = page.locator(".collection-order > li");
  await expect(rows).toHaveCount(3);
  const client = await page.context().newCDPSession(page);
  await page.setViewportSize({ width: 390, height: 430 });
  const placeLink = rows.first().getByRole("link");
  await expect(placeLink).toHaveCSS("touch-action", "auto");
  const place = await placeLink.boundingBox();
  if (!place) throw new Error("The first collection link should be visible");
  const origin = { x: place.x + place.width / 2, y: place.y + 15 };
  const collectionUrl = page.url();
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [origin],
  });
  await client.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ ...origin, y: origin.y - 110 }],
  });
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect
    .poll(() => page.evaluate(() => window.scrollY))
    .toBeGreaterThan(0);
  await expect(page).toHaveURL(collectionUrl);
  await expect(page.locator(".collection-order [data-dragging]")).toHaveCount(
    0,
  );
  await expect(rows.first()).toContainText("Stone Arch");

  await page.setViewportSize({ width: 390, height: 844 });
  const handle = page.getByRole("button", { name: "Reorder: Quiet Plateau" });
  await handle.scrollIntoViewIfNeeded();
  const atTop = await rows.first().boundingBox();
  const last = await handle.boundingBox();
  if (!atTop || !last) throw new Error("Collection handles should be visible");
  const start = { x: last.x + last.width / 2, y: last.y + last.height / 2 };
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [start],
  });
  await expect(rows.filter({ has: handle })).toHaveAttribute(
    "data-dragging",
    "true",
  );
  await client.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: start.x, y: atTop.y + 30 }],
  });
  await expect
    .poll(async () => (await handle.boundingBox())?.y)
    .toBeLessThan(atTop.y + 30);
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(page).toHaveURL(collectionUrl);
  await expect(rows.first()).toContainText("Quiet Plateau");

  await page.reload();
  await expect(rows).toHaveText([/Quiet Plateau/, /Stone Arch/, /Spring Bend/]);
  const top = await rows.first().boundingBox();
  const lower = await rows.nth(1).boundingBox();
  const firstHandle = page.getByRole("button", {
    name: "Reorder: Quiet Plateau",
  });
  const grip = await firstHandle.boundingBox();
  if (!top || !lower || !grip)
    throw new Error("Collection handles should be visible");
  const displaced = rows.filter({ hasText: "Stone Arch" });
  const gripX = grip.x + grip.width / 2;
  await page.mouse.move(gripX, grip.y + grip.height / 2);
  await page.mouse.down();
  await page.mouse.move(gripX, lower.y + lower.height / 2 + 15, {
    steps: 5,
  });
  await expect
    .poll(async () =>
      Math.abs(((await displaced.boundingBox())?.y ?? 0) - top.y),
    )
    .toBeLessThan(0.5);
  await page.mouse.up();
  await expect(rows).toHaveText([/Stone Arch/, /Quiet Plateau/, /Spring Bend/]);
  await expect(page).toHaveURL(collectionUrl);
  await expect(page.locator(".collection-order [data-dragging]")).toHaveCount(
    0,
  );

  await firstHandle.focus();
  await firstHandle.press("Space");
  await firstHandle.press("ArrowUp");
  await firstHandle.press("Escape");
  await expect(rows).toHaveText([/Stone Arch/, /Quiet Plateau/, /Spring Bend/]);
  await firstHandle.press("Space");
  await firstHandle.press("ArrowUp");
  await firstHandle.press("Space");
  await expect(rows).toHaveText([/Quiet Plateau/, /Stone Arch/, /Spring Bend/]);
  await firstHandle.press("Space");
  await firstHandle.press("ArrowDown");
  await firstHandle.press("Space");
  await expect(rows).toHaveText([/Stone Arch/, /Quiet Plateau/, /Spring Bend/]);

  await page.goto("/en/places/quiet-plateau");
  await page.getByRole("button", { name: "Remove saved place" }).click();
  await page.goto("/en/saved?view=collections");
  await page.getByRole("link", { name: /^Weekend in Georgia/ }).click();
  await expect(
    page.getByRole("heading", { name: "Weekend in Georgia" }),
  ).toBeVisible();
  await expect(
    page.locator(".stop-track article").getByRole("heading"),
  ).toHaveText(["Stone Arch", "Quiet Plateau", "Spring Bend"], {
    useInnerText: true,
  });
  await page.getByRole("link", { name: "Grid view" }).click();
  await page
    .locator(".stop-grid")
    .getByRole("link", { name: "Quiet Plateau" })
    .click();
  await expect(page).toHaveURL(/\/places\/quiet-plateau\?/);
  await expect(
    page.getByRole("navigation").getByRole("link", { name: "Saved" }),
  ).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect(page).toHaveURL(/layout=grid&stop=1/);
  await page.getByRole("link", { name: "Carousel view" }).click();
  await expect(page.locator(".stop-controls")).toContainText("2 / 3");
  await page.getByRole("link", { name: "Grid view" }).click();
  for (const place of ["Stone Arch", "Quiet Plateau", "Spring Bend"]) {
    await page.locator(".stop-grid").getByRole("link", { name: place }).click();
    const visit = page.getByRole("button", { name: "Visited", exact: true });
    await visit.click();
    await expect(visit).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("link", { name: "Back", exact: true }).click();
    await expect(page.locator(".stop-grid")).toBeVisible();
  }
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await expect(
    page.getByRole("img", { name: "All places visited" }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Collection settings: Weekend in Georgia" })
    .click();
  await expect(rows.nth(1)).toContainText("Quiet Plateau");
  await page
    .getByRole("button", { name: "Remove from collection: Quiet Plateau" })
    .click();
  await expect(rows).toHaveCount(2);

  for (const id of ["stone-arch", "spring"]) {
    await page.goto(`/en/places/${id}`);
    await page.getByRole("button", { name: "Remove saved place" }).click();
  }
  await page.goto("/en/saved?view=collections");
  await expect(
    page.getByRole("link", { name: /^Weekend in Georgia/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Save a place first" }),
  ).toHaveCount(0);
  const remove = page.getByRole("button", {
    name: "Delete collection: Weekend in Georgia",
  });
  await expect(remove).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await remove.click();
  await expect(
    page.getByRole("heading", { name: "Save a place first" }),
  ).toBeVisible();
});

test("a write error preserves collection drafts and allows retry", async ({
  page,
}) => {
  for (const id of ["stone-arch", "quiet-plateau"]) {
    await page.goto(`/en/places/${id}`);
    await page.getByRole("button", { name: "Save place" }).click();
    await expect(
      page.getByRole("button", { name: "Remove saved place" }),
    ).toBeVisible();
  }
  await page.goto("/en/saved?view=collections");
  await page.getByRole("link", { name: "New collection" }).click();
  const name = page.getByRole("textbox", {
    name: "Collection name",
    exact: true,
  });
  await name.fill("Weekend in Georgia");

  async function failNextWrite() {
    await page.evaluate(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function () {
        Storage.prototype.setItem = original;
        throw new DOMException("Storage full", "QuotaExceededError");
      };
    });
  }

  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Add Stone Arch" }).click();
  await page.getByRole("button", { name: "Add Quiet Plateau" }).click();
  await failNextWrite();
  await page.getByRole("button", { name: "Add 2 places", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Your selection is still here",
  );
  await expect(
    page.getByRole("button", { name: "Add Stone Arch" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Try again" }).click();

  await expect(name).toHaveValue("Weekend in Georgia");
  await name.fill("   ");
  await name.press("Enter");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Enter a collection name",
  );
  await name.fill("Weekend plans");
  await failNextWrite();
  await name.press("Enter");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Your draft is still here",
  );
  await expect(name).toHaveValue("Weekend plans");
  await failNextWrite();
  await page.getByRole("link", { name: "Back", exact: true }).click();
  await page
    .getByRole("link", { name: "Collection settings: Weekend in Georgia" })
    .click();
  await expect(name).toHaveValue("Weekend plans");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Your draft is still here",
  );
  await name.press("Tab");
  await page.getByRole("button", { name: "Save collection name" }).click();
  await page.reload();
  await expect(name).toHaveValue("Weekend plans");
  const rows = page.locator(".collection-order > li");
  await expect(rows.first()).toContainText("Stone Arch");
  await page.getByRole("button", { name: "Reorder: Quiet Plateau" }).focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowUp");
  await failNextWrite();
  await page.keyboard.press("Space");
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Your changes are still here",
  );
  await expect(rows).toHaveText([/Quiet Plateau/, /Stone Arch/]);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
  await page.reload();
  await expect(rows.first()).toContainText("Quiet Plateau");
});
