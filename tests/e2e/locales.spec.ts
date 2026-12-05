import { expect, test } from "@playwright/test";

test.use({ locale: "fr-FR" });

test("Russian is the root fallback and keyboard navigation opens English", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/ru$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  await expect(
    page.getByRole("heading", { name: "mimi", level: 1 }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Маршруты", exact: true }),
  ).toBeVisible();

  await expect(page.getByRole("link", { name: "English" })).toHaveText("eng");
  await expect(page.getByRole("link", { name: "English" })).toHaveCSS(
    "width",
    "48px",
  );
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "English" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("link", { name: "Русский" })).toHaveText("рус");
  await expect(page.getByRole("link", { name: "Русский" })).toHaveCSS(
    "width",
    "48px",
  );
  await expect(
    page.getByRole("heading", { name: "Routes", exact: true }),
  ).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
});

test("an unsupported locale returns 404", async ({ request }) => {
  expect((await request.get("/fr")).status()).toBe(404);
});
