import { expect, test } from "@playwright/test";
import { siteTitle, siteUrl } from "../src/lib/site";

for (const viewport of [
  { width: 320, height: 900 }, { width: 390, height: 844 },
  { width: 768, height: 1024 }, { width: 1280, height: 800 }, { width: 1440, height: 900 },
]) {
  test(`portfolio, images and layout at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    page.on("response", (response) => {
      if (response.request().resourceType() === "image" && response.status() >= 400) errors.push(response.url());
    });
    expect((await page.goto("/"))?.status()).toBe(200);
    await expect(page).toHaveTitle(siteTitle);
    await expect(page.locator("html")).toHaveAttribute("lang", "ja");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("占部 駿祐");
    await expect(page.getByText("個人サイト・プレビュー", { exact: true })).toHaveCount(0);
    await expect(page.locator("#preview-work article")).toHaveCount(4);

    for (const id of ["home", "about", "favorites", "activities", "connect"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
    }
    for (const image of await page.locator("main img").all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
      await expect(image).toHaveAttribute("alt", /.+/);
    }
    const contact = page.getByRole("region", { name: "連絡先" });
    await expect(contact.locator(".pv-contact-email")).toHaveText("u.shunke@gmail.com");
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
    for (const href of ["https://github.com/Shunnsuke-cloud", "https://zenn.dev/shunn0429", "https://www.wantedly.com/id/shunsuke_urabe_a", "https://f-tcv.com/"]) {
      const link = contact.locator(`a[href="${href}"]`);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    expect(errors).toEqual([]);
  });
}

test("navigation and legacy deep links reach the corresponding sections", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "メインナビゲーション" });
  for (const [label, id] of [["プロフィール", "preview-profile"], ["街を探索", "preview-town"], ["開発実績", "preview-work"], ["連絡先", "preview-contact"]]) {
    await nav.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`#${id} h2`)).toBeInViewport();
  }
  for (const [alias, id] of [["about", "preview-profile"], ["favorites", "preview-town"], ["activities", "preview-work"], ["connect", "preview-contact"]]) {
    await page.goto(`/#${alias}`);
    await expect(page.locator(`#${id} h2`)).toBeInViewport();
  }
});

test("reduced motion disables smooth scrolling and needle sweep", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await page.locator("html").evaluate((node) => getComputedStyle(node).scrollBehavior)).toBe("auto");
  await expect(page.locator(".pv-gauge")).not.toHaveAttribute("data-sweeping", "");
  expect(await page.getByRole("heading", { level: 1 }).evaluate((node) => getComputedStyle(node).animationName)).toBe("none");
});

test("profile, projects and contact remain readable without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(new URL("/", baseURL).href);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("#preview-profile h2")).toHaveText("プロフィール");
  await expect(page.getByRole("heading", { name: "IntelliFlow" })).toBeVisible();
  await expect(page.locator("#preview-contact .pv-contact-email")).toHaveText("u.shunke@gmail.com");
  await context.close();
});

test("canonical, Open Graph image, favicon, sitemap and robots are served", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toContain('name="twitter:card" content="summary_large_image"');
  expect(html).toContain('property="og:title"');
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  expect(canonical).toBeTruthy();
  expect(new URL(canonical!).href).toBe(siteUrl);
  const ogUrl = html.match(/property="og:image" content="([^"]+)"/)?.[1]?.replaceAll("&amp;", "&");
  expect(ogUrl).toBeTruthy();
  const image = new URL(ogUrl!);
  const og = await request.get(image.pathname + image.search);
  expect(og.status()).toBe(200);
  expect(og.headers()["content-type"]).toContain("image/png");
  expect((await request.get("/icon.svg")).status()).toBe(200);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`<loc>${siteUrl}</loc>`);
  expect(sitemap).not.toContain("/preview");
  expect(await (await request.get("/robots.txt")).text()).toContain(`Sitemap: ${siteUrl}sitemap.xml`);
});
