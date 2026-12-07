import { expect, test } from "@playwright/test";

test("a saved route reopens from Saved and keeps the route context", async ({
  page,
}) => {
  await page.goto("/en/routes");
  const card = page
    .locator(".route-preview")
    .filter({ hasText: "Trail to Quiet Plateau" });
  await card.getByRole("button", { name: "Save route" }).click();
  await expect(
    card.getByRole("button", { name: "Remove saved route" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/\/en\/routes$/);
  await page.getByRole("link", { name: "Saved", exact: true }).click();
  await page
    .getByRole("navigation", { name: "Saved" })
    .getByRole("link", { name: "Routes" })
    .click();
  await expect(page).toHaveURL(/saved\?view=routes$/);
  await page.reload();
  await page.getByRole("link", { name: /Trail to Quiet Plateau/ }).click();
  await expect(
    page.getByRole("button", { name: "Remove saved route" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Stone Arch", exact: true }).click();
  await expect(page).toHaveURL(/places\/stone-arch\?.*from=saved-route/);
  await page.getByRole("button", { name: "Visited", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Visited", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Back" }).click();
  await expect(page).toHaveURL(
    /routes\/trail-to-quiet-plateau\?view=carousel&stop=0&from=saved$/,
  );
  await page.getByRole("link", { name: "Back" }).click();
  await expect(page).toHaveURL(/saved\?view=routes$/);
  await page.getByRole("button", { name: "Remove saved route" }).click();
  await expect(
    page.getByRole("heading", { name: "No saved routes yet" }),
  ).toBeVisible();
});

test("visited marks stay in sync between place details and Saved", async ({
  page,
}) => {
  await page.goto("/en/places/stone-arch");
  await expect(
    page.getByRole("button", { name: "Visited", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Save place" }).click();
  await page.getByRole("link", { name: "Saved", exact: true }).click();
  await page.getByRole("link", { name: /Stone Arch/ }).click();
  await page.getByRole("button", { name: "Visited", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Visited", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Back" }).click();
  await expect(
    page.getByRole("button", { name: "Visited: Stone Arch" }),
  ).toHaveAttribute("aria-pressed", "true");
  const visit = page.getByRole("button", { name: "Visited: Stone Arch" });
  const remove = page.getByRole("button", { name: "Remove saved place" });
  await expect(visit.locator('[data-state-artwork="marked"] img')).toHaveCSS(
    "width",
    "16px",
  );
  await expect(remove.locator("img")).toHaveCSS("width", "16px");
  await visit.click();
  await page.getByRole("link", { name: /Stone Arch/ }).click();
  await expect(
    page.getByRole("button", { name: "Visited", exact: true }),
  ).toHaveAttribute("aria-pressed", "false");
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Visited", exact: true }),
  ).toHaveAttribute("aria-pressed", "false");
});

test("a saved route displays completion only while every place is visited", async ({
  page,
}) => {
  const saved = "/en/saved?view=routes";
  const stop =
    "/en/places/slate-lookout?route=trail-to-quiet-plateau&view=grid&stop=4&from=saved-route";
  await page.goto(saved);
  await page.evaluate(() => {
    localStorage.setItem("hinki.saved-routes.v1", '["trail-to-quiet-plateau"]');
    localStorage.setItem(
      "hinki.visited-places.v1",
      '["stone-arch","spring","quiet-plateau","fern-hollow"]',
    );
  });
  await page.reload();
  const complete = page.getByRole("img", { name: "All places visited" });
  await expect(
    page.getByRole("button", { name: "Remove saved route" }).locator("img"),
  ).toHaveCSS("width", "16px");
  await expect(complete).toHaveCount(0);
  await page.goto(stop);
  await page.getByRole("button", { name: "Visited", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Visited", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goto(saved);
  await expect(complete.locator("img")).toHaveCSS("width", "16px");
  await expect(complete.locator("img")).toHaveAttribute(
    "src",
    "/mimi/success-checked.svg",
  );
  await page.goto(stop);
  await page.getByRole("button", { name: "Visited", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Visited", exact: true }),
  ).toHaveAttribute("aria-pressed", "false");
  await page.goto(saved);
  await expect(
    page.getByRole("button", { name: "Remove saved route" }),
  ).toBeVisible();
  await expect(complete).toHaveCount(0);
});

test("a route saved from the quiz keeps visit progress across tabs", async ({
  page,
  context,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(
    "/en/quiz?kind=route&region=quiet-plateau&minutes=120&interest=views&step=result",
  );
  await expect(
    page.getByRole("heading", { name: "Closest match" }),
  ).toBeVisible();
  await page.getByRole("link", { name: /Trail to Quiet Plateau/ }).click();
  await page.getByRole("button", { name: "Save route" }).click();
  await expect(
    page.getByRole("button", { name: "Remove saved route" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Stone Arch", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Visited", exact: true }),
  ).toHaveCount(0);

  const saved = await context.newPage();
  await saved.emulateMedia({ reducedMotion: "reduce" });
  await saved.goto("/en/saved?view=routes");
  await saved.getByRole("link", { name: /Trail to Quiet Plateau/ }).click();
  await saved.getByRole("link", { name: "Stone Arch", exact: true }).click();
  const visit = saved.getByRole("button", { name: "Visited", exact: true });
  await visit.click();
  await expect(visit).toHaveAttribute("aria-pressed", "true");

  await page.goto(await saved.url());
  const synced = page.getByRole("button", { name: "Visited", exact: true });
  await expect(synced).toHaveAttribute("aria-pressed", "true");
  await visit.click();
  await expect(synced).toHaveAttribute("aria-pressed", "false");
  await page.reload();
  await expect(synced).toHaveAttribute("aria-pressed", "false");
});

test("open Saved tabs reflect marks, collections and storage clearing across tabs", async ({
  page,
  context,
}) => {
  const editor = await context.newPage();
  await page.goto("/en/saved");
  await editor.goto("/en/places/stone-arch");
  await editor.getByRole("button", { name: "Save place" }).click();
  await expect(page.getByRole("link", { name: /Stone Arch/ })).toBeVisible();

  await editor.goto("/en/places/stone-arch?from=saved");
  await editor.getByRole("button", { name: "Visited", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Visited: Stone Arch" }),
  ).toHaveAttribute("aria-pressed", "true");

  const tabs = page.getByRole("navigation", { name: "Saved" });
  await tabs.getByRole("link", { name: "Routes" }).click();
  await expect(page.getByText("No saved routes yet")).toBeVisible();
  await editor.goto("/en/routes/trail-to-quiet-plateau");
  await editor.getByRole("button", { name: "Save route" }).click();
  await expect(
    page.getByRole("link", { name: /Trail to Quiet Plateau/ }),
  ).toBeVisible();

  await tabs.getByRole("link", { name: "Collections" }).click();
  await expect(page.getByText("No collections yet")).toBeVisible();
  await editor.goto("/en/saved?view=collections");
  await editor.getByRole("link", { name: "New collection" }).click();
  await editor.getByLabel("Collection name").fill("Across tabs");
  await editor.getByRole("button", { name: "Continue" }).click();
  await editor.getByRole("button", { name: "Add Stone Arch" }).click();
  await editor.getByRole("button", { name: "Add 1 place" }).click();
  await expect(page.getByRole("link", { name: /^Across tabs / })).toBeVisible();

  await editor.evaluate(() => localStorage.clear());
  await expect(page.getByText("Save a place first")).toBeVisible();
  await tabs.getByRole("link", { name: "Routes" }).click();
  await expect(page.getByText("No saved routes yet")).toBeVisible();
});
