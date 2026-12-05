import { expect, test } from "@playwright/test";

test("places keep the quiz context when opening a result", async ({ page }) => {
  await page.goto("/en");
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Quiz" })
    .click();
  await page
    .getByRole("main")
    .getByRole("link", { name: "Places", exact: true })
    .click();
  await page.getByText("Quiet Plateau", { exact: true }).click();
  await expect(
    page.getByRole("radio", { name: "Quiet Plateau" }),
  ).toBeChecked();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByText("Up to 30 min", { exact: true }).click();
  await expect(page.getByRole("radio", { name: "Up to 30 min" })).toBeChecked();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByText("Views", { exact: true }).click();
  await expect(page.getByRole("checkbox", { name: "Views" })).toBeChecked();
  await page.getByRole("button", { name: "Show places" }).click();
  await page
    .getByRole("main")
    .getByRole("link", { name: "Stone Arch" })
    .click();
  await expect(
    page.getByRole("navigation").getByRole("link", { name: "Quiz" }),
  ).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "Back" }).click();
  await expect(
    page.getByRole("heading", { name: "Places", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Edit criteria" }).click();
  await expect(page.getByRole("checkbox", { name: "Views" })).toBeChecked();
});

test("the closest route explains the mismatch and preserves its route stop on return", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(
    "/en/quiz?kind=route&region=quiet-plateau&minutes=120&interest=views&step=result",
  );
  await expect(
    page.getByRole("heading", { name: "Closest match" }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "No exact match. This route takes 2 hr 40 min, compared with your 2-hour limit",
    ),
  ).toBeVisible();
  await page.getByRole("link", { name: /Trail to Quiet Plateau/ }).click();
  await expect(
    page.getByRole("navigation").getByRole("link", { name: "Quiz" }),
  ).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "Grid view" }).click();
  await expect(page).toHaveURL(/view=grid/);
  await expect(page.getByRole("link", { name: "Carousel view" })).toBeVisible();
  await page.getByRole("link", { name: "Spring Bend" }).click();
  await expect(page).toHaveURL(/quiz\/places\/spring/);
  await expect(page.getByRole("link", { name: "Back" })).toHaveAttribute(
    "href",
    /view=grid&stop=1/,
  );
  await expect(
    page.getByRole("heading", { name: "Spring Bend" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back" }).click();
  await expect(page).toHaveURL(
    /\/quiz\/routes\/trail-to-quiet-plateau\?view=grid&stop=1/,
  );
  await page.getByRole("link", { name: "Back" }).click();
  await expect(
    page.getByRole("heading", { name: "Closest match" }),
  ).toBeVisible();
});

test("the Russian quiz offers individual bookmarks and opens on the first question", async ({
  page,
}) => {
  await page.goto(
    "/ru/quiz?kind=places&region=quiet-plateau&minutes=30&interest=views&step=result",
  );
  await expect(
    page.getByRole("heading", { name: "Места", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Сохранить как коллекцию" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Сохранить место" }).first(),
  ).toBeVisible();
  await page.goto("/ru/quiz");
  await expect(
    page.getByRole("heading", { name: "Что вы хотите найти?" }),
  ).toBeVisible();
  await expect(page.getByText("Продолжить квиз", { exact: true })).toHaveCount(
    0,
  );
  await expect(
    page.getByText("Сбросить прогресс", { exact: true }),
  ).toHaveCount(0);
});

test("quiz options use the shared rebound and Continue animates before moving on", async ({
  page,
}) => {
  await page.goto("/en/quiz?kind=places");
  const option = page
    .locator("label.quiz-option")
    .filter({ hasText: "Quiet Plateau" });
  await option.click();
  await expect
    .poll(
      () =>
        option.evaluate((element) =>
          element
            .getAnimations()
            .some((animation) =>
              (animation.effect as KeyframeEffect)
                .getKeyframes()
                .some((frame) => frame.scale === "1.018"),
            ),
        ),
      { intervals: [15, 30, 50], timeout: 500 },
    )
    .toBe(true);
  await expect(
    page.getByRole("radio", { name: "Quiet Plateau" }),
  ).toBeChecked();

  const next = page.getByRole("button", { name: "Continue" });
  await next.click();
  await expect
    .poll(
      () =>
        next.evaluate((element) =>
          element
            .getAnimations()
            .some((animation) =>
              (animation.effect as KeyframeEffect)
                .getKeyframes()
                .some((frame) => frame.scale === "1.018"),
            ),
        ),
      { intervals: [15, 30, 50], timeout: 500 },
    )
    .toBe(true);
  await expect(
    page.getByRole("heading", { name: "How long per place?" }),
  ).toBeVisible();
});

test("an exact route opens inside Quiz with its authored stop order", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(
    "/en/quiz?kind=route&region=willow-valley&minutes=120&interest=water&step=result",
  );
  await expect(
    page.getByRole("heading", { name: "From Willow Pool to Evening Meadow" }),
  ).toBeVisible();
  await expect(
    page.getByRole("navigation").getByRole("link", { name: "Quiz" }),
  ).toHaveAttribute("aria-current", "page");
  await page.getByRole("link", { name: "Grid view" }).click();
  await expect(page.getByRole("article").getByRole("heading")).toHaveText([
    "Willow Pool",
    "Copper Ridge",
    "Orchard Wall",
    "Reed Crossing",
    "Evening Meadow",
  ]);
  await page.getByRole("link", { name: "Willow Pool", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/quiz\/places\/willow-pool/);
  await page.getByRole("link", { name: "Back" }).click();
  await expect(page).toHaveURL(
    /\/en\/quiz\/routes\/willow-to-evening-meadow\?view=grid&stop=0/,
  );
  await expect(
    page.getByRole("heading", { name: "From Willow Pool to Evening Meadow" }),
  ).toBeVisible();
});

test("a full day from Tbilisi matches Olya's route and exposes stop maps", async ({
  page,
}) => {
  await page.goto(
    "/en/quiz?kind=route&region=tbilisi&minutes=930&interest=nature&interest=local-culture&step=result&view=grid",
  );
  await expect(
    page.getByRole("heading", {
      name: "Rabati, Vardzia and Borjomi from Tbilisi",
    }),
  ).toBeVisible();
  await expect(page.getByRole("article").getByRole("heading")).toHaveText([
    "Rabati Fortress",
    "Vardzia",
    "Ekaterine Spring, Borjomi",
  ]);
  await page.getByRole("link", { name: "Vardzia", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Open in Google Maps" }),
  ).toHaveAttribute("href", /google\.com\/maps\/search\/.*Vardzia/);
});
