import { expect, test } from "@playwright/test";
import {
  brand,
  doctors,
  founder,
  history,
  media,
  registrations,
} from "../src/data/site-data";
import { resolvedFeatures, verifiedRegistrations } from "../src/lib/site";

test.describe("/about", () => {
  test("page structure", async ({ page }) => {
    await page.goto("/about");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      `About ${brand.shortName}`,
    );
    for (const name of [history.heading, founder.name, "Ready when you are"]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
    }
    if (verifiedRegistrations.length > 0) {
      await expect(
        page.getByRole("heading", {
          level: 2,
          name: "Who we are registered with",
        }),
      ).toBeVisible();
    }
    if (resolvedFeatures.doctorsSection) {
      await expect(
        page.getByRole("heading", { level: 2, name: "Doctors on Board" }),
      ).toBeVisible();
    }
  });

  test("history panel: reception photo, history copy and call numbers", async ({
    page,
  }) => {
    await page.goto("/about");
    const section = page.locator("section", {
      has: page.locator("#history-heading"),
    });
    await expect(
      section.getByRole("heading", { level: 2, name: history.heading }),
    ).toBeVisible();
    await expect(
      section.getByRole("img", { name: media.real.receptionFront.alt }),
    ).toBeVisible();
    for (const paragraph of history.paragraphs) {
      await expect(section.getByText(paragraph)).toBeVisible();
    }
    for (const number of history.callAnytime) {
      await expect(section.locator(`a[href="tel:${number}"]`)).toBeVisible();
    }
  });

  test("registration tiles reveal one by one and lift", async ({
    page,
  }) => {
    await page.goto("/about");
    const tiles = page
      .locator("section", { has: page.locator("#registrations-heading") })
      .getByRole("listitem");
    await expect(tiles).toHaveCount(verifiedRegistrations.length);
    for (const tile of await tiles.all()) {
      await expect(tile).toHaveAttribute("data-reveal");
      await expect(tile).toHaveClass(/card-hover/);
    }
  });

  test("history includes the founding year", async ({
    page,
  }) => {
    await page.goto("/about");
    const section = page.locator("section", {
      has: page.locator("#history-heading"),
    });
    await expect(section).toContainText(String(brand.foundedYear.value));
  });

  test("registrations are explained, never called accreditation", async ({
    page,
  }) => {
    await page.goto("/about");
    for (const registration of registrations.filter((r) => r.verified)) {
      await expect(
        page.getByRole("main").getByText(registration.explainer),
      ).toBeVisible();
    }
    await expect(page.locator("main")).not.toContainText(/accredit/i);
  });

  test("hidden sections stay hidden", async ({ page }) => {
    await page.goto("/about");
    await expect(
      page.getByRole("heading", { name: "Doctors on Board" }),
    ).toHaveCount(resolvedFeatures.doctorsSection ? 1 : 0);
    if (resolvedFeatures.doctorsSection) {
      await expect(
        page
          .locator("section", { has: page.locator("#doctors-heading") })
          .getByRole("listitem"),
      ).toHaveCount(doctors.length);
    }
    await expect(page.locator("body")).not.toContainText(/TODO|Lorem|0 ?K\b/);
    await expect(page.getByText("Draft copy.")).toHaveCount(0);
  });
});
