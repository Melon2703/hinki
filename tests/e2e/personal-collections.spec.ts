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
  await page.getByLabel("Collection name").fill("Weekend in Georgia");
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
    page.getByRole("link", { name: /Weekend in Georgia/ }),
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
  await page.getByLabel("Collection name").fill("Weekend in Georgia");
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
  const atTop = await rows.first().boundingBox();
  const last = await rows.last().boundingBox();
  if (!atTop || !last) throw new Error("Collection rows should be visible");
  const client = await page.context().newCDPSession(page);
  const start = { x: last.x + 110, y: last.y + last.height / 2 };
  await client.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [start],
  });
  await expect(rows.last()).toHaveAttribute("data-lifted", "true");
  await client.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: [{ x: start.x, y: atTop.y + 30 }],
  });
  await expect
    .poll(async () => (await rows.last().boundingBox())?.y)
    .toBeLessThan(atTop.y);
  await client.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await expect(rows.first()).toContainText("Quiet Plateau");
  await expect
    .poll(() =>
      rows.first().evaluate((row) =>
        row.getAnimations().some((animation) => {
          const keyframes = (animation.effect as KeyframeEffect).getKeyframes();
          const start = keyframes[0]?.transform;
          return (
            typeof start === "string" &&
            new DOMMatrix(start).m42 < -5 &&
            new DOMMatrix(String(keyframes.at(-1)?.transform)).m42 === 0
          );
        }),
      ),
    )
    .toBe(true);

  await page.reload();
  await expect(rows).toHaveText([/Quiet Plateau/, /Stone Arch/, /Spring Bend/]);
  const top = await rows.first().boundingBox();
  const neighbor = rows.nth(1);
  const lower = await neighbor.boundingBox();
  if (!top || !lower) throw new Error("Collection rows should be visible");
  const displaced = rows.filter({ hasText: "Stone Arch" });
  await page.mouse.move(top.x + 110, top.y + top.height / 2);
  await page.mouse.down();
  await page.mouse.move(top.x + 110, lower.y + lower.height / 2 + 15, {
    steps: 5,
  });
  await expect
    .poll(async () =>
      Math.abs(((await displaced.boundingBox())?.y ?? 0) - top.y),
    )
    .toBeLessThan(0.5);
  await page.mouse.up();
  await expect(rows).toHaveText([/Stone Arch/, /Quiet Plateau/, /Spring Bend/]);
  expect(
    await displaced.evaluate((row) =>
      row.getAnimations().map((animation) => ({
        kind: animation.constructor.name,
        frames: (animation.effect as KeyframeEffect).getKeyframes(),
      })),
    ),
  ).toEqual([]);
  expect(
    Math.abs(((await displaced.boundingBox())?.y ?? 0) - top.y),
  ).toBeLessThan(0.5);

  await page.goto("/en/places/quiet-plateau");
  await page.getByRole("button", { name: "Remove saved place" }).click();
  await page.goto("/en/saved?view=collections");
  await page.getByRole("link", { name: /Weekend in Georgia/ }).click();
  await expect(rows.nth(1)).toContainText("Quiet Plateau");
  await rows.nth(1).getByRole("link").click();
  await expect(page).toHaveURL(/\/places\/quiet-plateau\?/);
  await page.getByRole("link", { name: "Back", exact: true }).click();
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
    page.getByRole("link", { name: /Weekend in Georgia/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Save a place first" }),
  ).toHaveCount(0);
  const remove = page.getByRole("button", {
    name: "Delete collection: Weekend in Georgia",
  });
  await expect(remove).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await remove.click();
  await expect
    .poll(
      () =>
        remove.evaluate((element) =>
          element
            .getAnimations()
            .some((animation) =>
              (animation.effect as KeyframeEffect)
                .getKeyframes()
                .some((frame) => frame.scale === "1.018"),
            ),
        ),
      { intervals: [15, 30, 50] },
    )
    .toBe(true);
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
  const name = page.getByLabel("Collection name");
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

  await expect(
    page.getByRole("heading", { name: "Weekend in Georgia" }),
  ).toBeVisible();
  const rows = page.locator(".collection-order > li");
  await expect(rows.first()).toContainText("Stone Arch");
  await rows.last().focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowUp");
  await expect(page.getByRole("status")).toHaveText(
    "Quiet Plateau, position 1 of 2",
  );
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

test("Saved buttons compress and rebound without borders", async ({ page }) => {
  await page.goto("/en/saved");
  const places = page
    .getByRole("navigation", { name: "Saved" })
    .getByRole("link", { name: "Places", exact: true });
  await expect(places).toHaveCSS("border-top-width", "0px");
  const bounds = await places.boundingBox();
  if (!bounds) throw new Error("Saved tabs should be visible");
  await page.mouse.move(
    bounds.x + bounds.width / 2,
    bounds.y + bounds.height / 2,
  );
  await page.mouse.down();
  await expect(places).toHaveCSS("scale", "0.95");
  await places.evaluate((control) => {
    control.addEventListener(
      "pointerup",
      () => {
        const start = performance.now();
        let peak = 1;
        function sample() {
          peak = Math.max(
            peak,
            Number.parseFloat(getComputedStyle(control).scale) || 1,
          );
          if (performance.now() - start < 300) requestAnimationFrame(sample);
          else control.setAttribute("data-tested-peak-scale", String(peak));
        }
        requestAnimationFrame(sample);
      },
      { once: true },
    );
  });
  await page.mouse.up();
  await expect
    .poll(async () =>
      Number(await places.getAttribute("data-tested-peak-scale")),
    )
    .toBeGreaterThan(1.005);
  await expect(places).toHaveCSS("scale", "none");
});

test("a quick click produces the full Saved button feedback", async ({
  page,
}) => {
  await page.goto("/en/saved");
  const button = page
    .getByRole("navigation", { name: "Saved" })
    .getByRole("link", { name: "Places", exact: true });
  await button.click();
  await expect
    .poll(
      () =>
        button.evaluate((element) =>
          element.getAnimations().some((animation) => {
            const frames = (animation.effect as KeyframeEffect).getKeyframes();
            return (
              frames.some((frame) => frame.scale === "0.95") &&
              frames.some((frame) => frame.scale === "1.018")
            );
          }),
        ),
      { intervals: [15, 30, 50] },
    )
    .toBe(true);
});

test("a Saved tab shows its press feedback before navigating", async ({
  page,
}) => {
  await page.goto("/en/saved");
  const tab = page.getByRole("link", { name: "Collections", exact: true });
  const result = await tab.evaluate((element: HTMLAnchorElement) => {
    element.click();
    return {
      search: location.search,
      feedback: element
        .getAnimations()
        .some((animation) =>
          (animation.effect as KeyframeEffect)
            .getKeyframes()
            .some((frame) => frame.scale === "1.018"),
        ),
    };
  });
  expect(result).toEqual({ search: "", feedback: true });
  await expect(page).toHaveURL(/view=collections$/);
});
