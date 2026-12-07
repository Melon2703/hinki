import { expect, test } from "@playwright/test";

test("launches offline with cached public lists and keeps guest edits across windows", async ({
  context,
  page,
}) => {
  await page.goto("/en/places");
  const stoneArch = page.getByRole("article").filter({
    has: page.getByRole("link", { name: "Stone Arch", exact: true }),
  });
  await stoneArch.getByRole("button", { name: "Save place" }).click();
  await expect(
    stoneArch.getByRole("button", { name: "Remove saved place" }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => navigator.serviceWorker.getRegistration()),
  ).toBeUndefined();

  // Simulate the installed window in the same Chromium storage profile.
  const launch = await context.newPage();
  await launch.addInitScript(() =>
    Object.defineProperty(navigator, "standalone", { value: true }),
  );
  await launch.goto("/");
  await expect(launch).toHaveURL(/\/en$/);
  await expect
    .poll(() =>
      launch.evaluate(() => navigator.serviceWorker.controller?.scriptURL),
    )
    .toMatch(/\/sw\.js$/);
  const nav = launch.locator(".capsule");
  await nav.getByRole("link", { name: "Places" }).click();
  await expect(launch.getByRole("link", { name: "Stone Arch" })).toBeVisible();
  await nav.getByRole("link", { name: "Saved" }).click();
  await expect(launch.getByRole("link", { name: "Stone Arch" })).toBeVisible();

  for (const path of ["/en", "/en/places", "/en/saved"]) {
    await expect
      .poll(() =>
        launch.evaluate(
          async (path) => Boolean(await caches.match(path)),
          path,
        ),
      )
      .toBe(true);
  }
  await nav.getByRole("link", { name: "Home" }).click();
  await expect(launch).toHaveURL(/\/en$/);
  const revalidation = context.waitForEvent("request", {
    predicate: (request) =>
      request.serviceWorker() !== null &&
      new URL(request.url()).pathname === "/en/places",
  });
  await nav.getByRole("link", { name: "Places" }).click();
  expect((await revalidation).headers()["if-none-match"]).toBeTruthy();

  await context.setOffline(true);
  await launch.goto("/");
  await expect(launch).toHaveURL(/\/en$/);
  await nav.getByRole("link", { name: "Places" }).click();
  await expect(launch.getByRole("link", { name: "Stone Arch" })).toBeVisible();
  await nav.getByRole("link", { name: "Saved" }).click();
  const visit = launch.getByRole("button", { name: "Visited: Stone Arch" });
  await visit.click();
  await expect(visit).toHaveAttribute("aria-pressed", "true");

  await launch.getByRole("link", { name: "Collections" }).click();
  await launch.getByRole("link", { name: "New collection" }).click();
  await launch
    .getByRole("textbox", { name: "Collection name" })
    .fill("Offline trip");
  await launch.getByRole("button", { name: "Continue" }).click();
  await launch.getByRole("button", { name: "Add Stone Arch" }).click();
  await launch
    .getByRole("button", { name: "Add 1 place", exact: true })
    .click();
  await launch.reload();
  const name = launch.getByRole("textbox", { name: "Collection name" });
  await expect(name).toHaveValue("Offline trip");
  await name.fill("Renamed offline");
  await launch.getByRole("button", { name: "Save collection name" }).click();
  await launch.reload();
  await expect(name).toHaveValue("Renamed offline");

  const unavailable = await launch.goto("/en/quiz");
  expect(unavailable?.status()).toBe(503);
  await expect(
    launch.getByRole("heading", { name: "This page is unavailable offline" }),
  ).toBeVisible();
  await context.setOffline(false);
  await launch.getByRole("link", { name: "Try again" }).click();
  await expect(
    launch.getByRole("heading", { name: "This page is unavailable offline" }),
  ).toHaveCount(0);

  await page.goto("/en/saved");
  await expect(
    page.getByRole("button", { name: "Visited: Stone Arch" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("link", { name: "Collections" }).click();
  await expect(
    page.getByRole("link", { name: /^Renamed offline/ }),
  ).toBeVisible();
});
