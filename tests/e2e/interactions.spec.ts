import { expect, test } from "@playwright/test";

test("/compare keeps shareable query strings across presets, selects and swap", async ({
  page,
}) => {
  await page.goto("/compare?a=0.13.0&b=32.1", { waitUntil: "networkidle" });

  const selectA = page.locator("#release-release-a");
  const selectB = page.locator("#release-release-b");
  await expect(selectA).toHaveValue("0.13.0");
  await expect(selectB).toHaveValue("32.1");
  await expect(page.getByRole("heading", { name: "0.13.0 vs 32.1." })).toBeVisible();

  const summary = page.getByText(/Showing \d+ of 35 capabilities/);
  await expect(summary).toContainText("Showing 30 of 35 capabilities");
  await expect(summary).toContainText("unchanged hidden");

  await page.getByRole("button", { name: /Show unchanged/ }).click();
  await expect(summary).toContainText("Showing 35 of 35 capabilities");

  await page.getByRole("button", { name: "SegWit → Taproot" }).click();
  await expect(page).toHaveURL(/a=0\.13\.0&b=0\.21\.0/);
  await expect(page.getByRole("heading", { name: "0.13.0 vs 0.21.0." })).toBeVisible();

  await selectB.selectOption("0.20.0");
  await expect(page).toHaveURL(/a=0\.13\.0&b=0\.20\.0/);
  await expect(page.getByRole("heading", { name: "0.13.0 vs 0.20.0." })).toBeVisible();

  await page.getByRole("button", { name: "Swap release A and release B" }).click();
  await expect(page).toHaveURL(/a=0\.20\.0&b=0\.13\.0/);
  await expect(selectA).toHaveValue("0.20.0");
  await expect(selectB).toHaveValue("0.13.0");
});

test("timeline filters stay in sync with the query string", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });

  const counter = page.getByText(/^\d+ of 94$/);
  await expect(counter).toHaveText("94 of 94");

  await page.getByRole("button", { name: /^Events/ }).click();
  await expect(page.getByRole("button", { name: /^Events/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(counter).toHaveText("55 of 94");
  await expect(page).toHaveURL(/scope=events/);

  await page.getByRole("button", { name: /^Topics/ }).click();
  const popover = page.getByRole("dialog", { name: "Filter by topic" });
  await expect(popover).toBeVisible();
  await popover.getByRole("checkbox", { name: /Bugs/ }).click();
  await page.keyboard.press("Escape");
  await expect(popover).toBeHidden();

  await expect(counter).toHaveText("4 of 94");
  await expect(page).toHaveURL(/scope=events/);
  await expect(page).toHaveURL(/topics=bug/);
  await expect(page.getByRole("button", { name: "Remove Bugs filter" })).toBeVisible();

  await page.getByRole("button", { name: "Reset all filters" }).click();
  await expect(counter).toHaveText("94 of 94");
  await expect(page).not.toHaveURL(/topics=bug/);

  const search = page.getByPlaceholder("Search: Pizza Day, BIP 174…");
  await search.fill("Pizza Day");
  await expect(counter).toHaveText("2 of 94");
  await expect(page).toHaveURL(/q=Pizza\+Day/);
  await expect(page.locator("#tl-event-tx-pizza-day")).toBeVisible();

  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(search).toHaveValue("");
  await expect(counter).toHaveText("94 of 94");
  await expect(page).not.toHaveURL(/q=/);
});

test("timeline deep link opens the referenced entry", async ({ page }) => {
  await page.goto("/?entry=tx-pizza-day", { waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Bitcoin Pizza Day", exact: true })).toBeVisible();
  await expect(page).toHaveURL(/entry=tx-pizza-day/);
});

test("people and bookmark hash links focus the target card", async ({ page }) => {
  await page.goto("/people#ava-chow", { waitUntil: "networkidle" });
  await expect(page.locator("#ava-chow").getByText("In focus")).toBeVisible();
  await expect(page.locator("#ava-chow")).toBeInViewport();

  await page.goto("/bookmarks#bookmark-sparrow-wallet", { waitUntil: "networkidle" });
  await expect(page.locator("#bookmark-sparrow-wallet").getByText("In focus")).toBeVisible();
  await expect(page.locator("#bookmark-sparrow-wallet")).toBeInViewport();
});
