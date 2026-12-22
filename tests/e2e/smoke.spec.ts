import { expect, test } from "@playwright/test";

const SITE_URL = "https://bitcoin-archive.vercel.app";

const ROUTES = [
  { path: "/", title: "The Bitcoin Archive", heading: "Seventeen years of a single program." },
  {
    path: "/people",
    title: "People — The Bitcoin Archive",
    heading: "The people behind the protocol.",
  },
  {
    path: "/bips",
    title: "BIPs — The Bitcoin Archive",
    heading: "The proposals that changed the rules.",
  },
  {
    path: "/glossary",
    title: "Glossary — The Bitcoin Archive",
    heading: "The words the protocol uses.",
  },
  {
    path: "/compare",
    title: "Compare releases — The Bitcoin Archive",
    heading: "Put two releases side by side.",
  },
  {
    path: "/sources",
    title: "Sources — The Bitcoin Archive",
    heading: "Where the archive gets its facts.",
  },
  {
    path: "/bookmarks",
    title: "Bookmarks — The Bitcoin Archive",
    heading: "The tools worth keeping open.",
  },
] as const;

for (const route of ROUTES) {
  test(`${route.path} renders without errors or overflow`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(`console: ${message.text()}`);
    });
    page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));

    const response = await page.goto(route.path, { waitUntil: "networkidle" });
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(route.title);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("h1")).toContainText(route.heading);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `${SITE_URL}${route.path}`,
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      `${SITE_URL}${route.path}`,
    );

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);
  });
}

test("root metadata points at the local social card", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });

  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "The Bitcoin Archive",
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    `${SITE_URL}/og.jpg`,
  );
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    "content",
    `${SITE_URL}/og.jpg`,
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image",
  );
  await expect(page.locator('link[rel="manifest"]')).toHaveCount(0);
});
