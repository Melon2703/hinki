import { expect, test } from "@playwright/test";

test("server returns 404 for unknown place and route slugs in browse and quiz", async ({
  request,
}) => {
  for (const base of [
    "/en/places",
    "/ru/routes",
    "/en/quiz/places",
    "/ru/quiz/routes",
  ]) {
    const response = await request.get(`${base}/missing-fixture`);
    expect(response.status(), base).toBe(404);
  }
});

test("server canonicalizes quiz answers and rejects an invalid result kind", async ({
  request,
}) => {
  const valid = await request.get(
    "/en/quiz?kind=route&region=quiet-plateau&minutes=120&interest=views&step=result",
  );
  const noisy = await request.get(
    "/en/quiz?kind=route&region=quiet-plateau&minutes=120&interest=unrecognized&interest=views&interest=views&step=result",
  );
  for (const response of [valid, noisy]) {
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain("Closest match");
    expect(html).toContain("Trail to Quiet Plateau");
    expect(html).toContain("compared with your 2-hour limit");
  }
  const invalid = await request.get("/en/quiz?kind=unknown&step=result");
  expect(invalid.status()).toBe(200);
  const html = await invalid.text();
  expect(html).toContain("An authored route");
  expect(html).not.toContain("Closest match");
});
