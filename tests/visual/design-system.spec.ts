import { expect, test } from "@playwright/test";

const closest =
  "/en/quiz?kind=route&region=quiet-plateau&minutes=120&interest=views&step=result";

test("catalog cards and closest route", async ({ page }) => {
  await page.goto("/en/places");
  await expect(page.getByRole("heading", { name: "Stone Arch" })).toBeVisible();
  await expect(page.getByRole("article").first()).toHaveScreenshot(
    "place-card.png",
  );

  await page.goto("/en/routes");
  await expect(
    page.getByRole("heading", { name: "Trail to Quiet Plateau" }),
  ).toBeVisible();
  await expect(page.getByRole("article").first()).toHaveScreenshot(
    "route-card.png",
  );

  await page.goto(closest);
  await expect(
    page.getByRole("heading", { name: "Closest match" }),
  ).toBeVisible();
  await expect(page).toHaveScreenshot("quiz-closest-route.png");
});

test("saved route with all stops visited", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("hinki.saved-routes.v1", '["trail-to-quiet-plateau"]');
    localStorage.setItem(
      "hinki.visited-places.v1",
      '["stone-arch","spring","quiet-plateau","fern-hollow","slate-lookout"]',
    );
  });
  await page.goto("/en/saved?view=routes");
  await expect(
    page.getByRole("img", { name: "All places visited" }),
  ).toBeVisible();
  await expect(page).toHaveScreenshot("saved-route-complete.png");
});

test("route carousel and grid share the summary and navigation", async ({
  page,
}) => {
  await page.goto("/en/routes/trail-to-quiet-plateau");
  const route = page.getByRole("main").filter({
    has: page.getByRole("link", { name: /^(Grid|Carousel) view$/ }),
  });
  const summary = route.getByText("5 stops · On foot · 100 min at the stops");
  await expect(summary).toBeVisible();
  await expect(page.getByRole("link", { name: "Grid view" })).toBeVisible();
  await expect(page).toHaveScreenshot("route-carousel.png");

  await page.getByRole("link", { name: "Grid view" }).click();
  await expect(page.getByRole("link", { name: "Carousel view" })).toBeVisible();
  await expect(summary).toBeVisible();
  await expect(page).toHaveScreenshot("route-grid.png");
});

test("the schedule covers the navigation with static shading", async ({
  page,
}) => {
  await page.goto("/en/routes/tbilisi-rabati-vardzia-borjomi");
  await page.getByRole("button", { name: "Day schedule" }).click();
  await expect(
    page.getByRole("dialog", { name: "Day schedule" }),
  ).toBeVisible();
  await expect(page).toHaveScreenshot("route-day-schedule.png");
});
