import { expect, test, type Locator } from "@playwright/test";
import { measure } from "./measure";

test("production journeys with cold and warm home", async ({
  page,
  browserName,
  hasTouch,
}, info) => {
  const audit = await measure(page, info, browserName === "chromium");
  const main = page.getByRole("main");
  const link = (name: string) => main.getByRole("link", { name, exact: true });
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const tap = (target: Locator) => (hasTouch ? target.tap() : target.click());
  const tab = (name: string) =>
    page.locator(".capsule").getByRole("link", { name, exact: true });
  const navigate = async (name: string) => {
    await tap(tab(name));
    await expect(tab(name)).toHaveAttribute("aria-current", "page");
    await expect(page).toHaveURL(
      new RegExp(name === "Home" ? "/en$" : `/en/${name.toLowerCase()}$`),
    );
  };
  const add = (name: string) => tap(button(`Add ${name}`));
  const settleImages = () =>
    expect
      .poll(
        () =>
          page
            .locator(".capsule img")
            .evaluateAll(
              (images) =>
                images.length > 0 &&
                images.every(
                  (img) => (img as HTMLImageElement).naturalWidth > 0,
                ),
            ),
        { timeout: 20_000 },
      )
      .toBe(true);
  const rows = page.locator(".collection-order > li");

  try {
    await audit.step("cold home", async () => {
      await page.goto("/en");
      await settleImages();
      await page.waitForTimeout(2500);
      await audit.snapshot("cold");
    });
    await audit.step("warm home", async () => {
      // Use a second normal navigation in the same browser context.
      await page.goto("/en");
      await settleImages();
      await page.waitForTimeout(2500);
      await audit.snapshot("warm");
    });
    await audit.step("places and place detail", async () => {
      await navigate("Places");
      await tap(link("Stone Arch"));
      await expect(page).toHaveURL(/\/places\/stone-arch$/);
      await expect(
        main.getByRole("heading", { name: "Stone Arch", exact: true }),
      ).toBeVisible();
    });
    await audit.step("bookmark and mark visited", async () => {
      await tap(button("Save place"));
      await expect(button("Remove saved place")).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await navigate("Saved");
      await tap(main.getByRole("link", { name: /^Stone Arch/ }));
      await tap(button("Visited"));
      await expect(button("Visited")).toHaveAttribute("aria-pressed", "true");
    });
    await audit.step("route detail and carousel scroll", async () => {
      await navigate("Routes");
      await tap(main.getByRole("link", { name: /Trail to Quiet Plateau/ }));
      await expect(page).toHaveURL(/trail-to-quiet-plateau$/);
      await expect(page.locator(".stop-track > article")).toHaveCount(5);
      await page.locator(".stop-track").evaluate((track) => {
        const second = track.children[1] as HTMLElement;
        track.scrollTo({ left: second.offsetLeft, behavior: "smooth" });
      });
      await expect(page.locator(".stop-controls")).toContainText("2 / 5");
      expect(
        await page
          .locator(".stop-track")
          .evaluate((element) => element.scrollLeft),
      ).toBeGreaterThan(0);
    });
    await audit.step("grid and carousel transitions", async () => {
      await tap(link("Grid view"));
      await expect(page.locator(".stop-grid > article")).toHaveCount(5);
      await expect(page.locator("html")).not.toHaveAttribute(
        "data-route-transition",
        /./,
      );
      await tap(link("Carousel view"));
      await expect(page.locator(".stop-controls")).toContainText("2 / 5");
      await expect(page.locator("html")).not.toHaveAttribute(
        "data-route-transition",
        /./,
      );
    });
    await audit.step("quiz", async () => {
      await navigate("Quiz");
      await tap(main.getByText("Places", { exact: true }));
      await expect(main.getByRole("radio", { name: "Places" })).toBeChecked();
      await tap(button("Continue"));
      await tap(main.getByText("Quiet Plateau", { exact: true }));
      await expect(
        main.getByRole("radio", { name: "Quiet Plateau" }),
      ).toBeChecked();
      await audit.snapshot("before quiz time submit");
      await tap(button("Continue"));
      await tap(main.getByText("Up to 30 min", { exact: true }));
      await expect(
        main.getByRole("radio", { name: "Up to 30 min" }),
      ).toBeChecked();
      await audit.snapshot("before quiz interests submit");
      await tap(button("Continue"));
      await tap(main.getByText("Views", { exact: true }));
      await expect(main.getByRole("checkbox", { name: "Views" })).toBeChecked();
      await audit.snapshot("before quiz result submit");
      await tap(button("Show places"));
      await expect(link("Stone Arch")).toBeVisible();
      await expect(page).toHaveURL(/step=result/);
    });
    await audit.step(
      "seed collection candidates through bookmarks",
      async () => {
        await navigate("Places");
        for (const name of ["Spring Bend", "Quiet Plateau"]) {
          const card = main
            .getByRole("article")
            .filter({ has: page.getByRole("link", { name, exact: true }) });
          await tap(card.getByRole("button", { name: "Save place" }));
          await expect(
            card.getByRole("button", { name: "Remove saved place" }),
          ).toBeVisible();
        }
      },
    );
    await audit.step("create and edit collection membership", async () => {
      await navigate("Saved");
      await tap(link("Collections"));
      await tap(link("New collection"));
      await page.getByLabel("Collection name").fill("Baseline trip");
      await tap(button("Continue"));
      await add("Stone Arch");
      await add("Spring Bend");
      await tap(button("Add 2 places"));
      await expect(rows).toHaveCount(2);
      await tap(link("Add saved places"));
      await add("Quiet Plateau");
      await tap(button("Add 1 place"));
      await expect(rows).toHaveText([
        /Stone Arch/,
        /Spring Bend/,
        /Quiet Plateau/,
      ]);
    });
    await audit.step("reorder and remove collection items", async () => {
      const handle = button("Reorder: Quiet Plateau");
      if (hasTouch && audit.cdp) {
        await handle.scrollIntoViewIfNeeded();
        const first = await rows.first().boundingBox();
        const last = await handle.boundingBox();
        if (!first || !last) throw new Error("Missing collection row geometry");
        const start = {
          x: last.x + last.width / 2,
          y: last.y + last.height / 2,
        };
        await audit.cdp.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [start],
        });
        await expect(rows.filter({ has: handle })).toHaveAttribute(
          "data-dragging",
          "true",
        );
        await audit.cdp.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x: start.x, y: first.y + 24 }],
        });
        await expect
          .poll(async () => (await handle.boundingBox())?.y)
          .toBeLessThan(first.y + 24);
        await audit.cdp.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
      } else {
        // The accessible reorder path is portable to the WebKit runner.
        await handle.press("Space");
        await handle.press("ArrowUp");
        await handle.press("ArrowUp");
        await handle.press("Space");
      }
      await expect(rows.first()).toContainText("Quiet Plateau");
      await tap(button("Remove from collection: Spring Bend"));
      await expect(rows).toHaveText([/Quiet Plateau/, /Stone Arch/]);
    });
    await audit.step("open and close schedule", async () => {
      await navigate("Routes");
      const authored = main.locator(
        'a.card-link[href$="/tbilisi-rabati-vardzia-borjomi"]',
      );
      await tap(authored);
      await tap(button("Day schedule"));
      const dialog = page.getByRole("dialog", { name: "Day schedule" });
      await expect(dialog.getByRole("listitem")).toHaveCount(11);
      await expect(dialog).toBeVisible();
      await page.waitForTimeout(350);
      await tap(button("Close schedule"));
      await expect(dialog).toBeHidden();
    });
    await audit.step("return to home", () => navigate("Home"));
    await audit.snapshot("journey");
    expect.soft(audit.navigation).toEqual(["cold home", "warm home"]);
    expect
      .soft(
        audit.errors.filter((message) =>
          /hydrat|Minified React error/i.test(message),
        ),
      )
      .toEqual([]);
  } finally {
    await audit.finish();
  }
});
