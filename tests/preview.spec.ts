import { expect, test, type Locator, type Page } from "@playwright/test";

async function loadTown(page: Page) {
  await page.locator("#preview-town").evaluate((section) => section.scrollIntoView({ behavior: "instant" }));
  const map = page.getByRole("region", { name: "URABE TOWN マップ" });
  await expect(map).toBeVisible();
  return map;
}

async function expectImage(image: Locator) {
  await image.scrollIntoViewIfNeeded();
  await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth)).toBeGreaterThan(0);
}

test("town exhibits, local photos, controls and stamp records work together", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("response", (response) => {
    if (response.request().resourceType() === "image" && response.status() >= 400) errors.push(response.url());
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.clock.setFixedTime(new Date("2026-07-01T01:30:00Z"));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "占部 駿祐", exact: true })).toBeVisible();
  await expect(page.locator("#preview-gallery")).toHaveCount(0);
  await expect(page.locator(".pv-town-field")).toHaveCount(0);
  await expect(page.locator(".pv-odometer")).toHaveText(/000/);
  await expectImage(page.locator(".pv-hero-photo img"));
  await page.locator("#preview-profile").evaluate((section) => section.scrollIntoView({ behavior: "instant" }));
  await expect(page.locator(".pv-scoreboard")).toHaveAttribute("data-power", "on");
  await expect(page.getByText("JPHACKS 2026 福岡B会場 スポンサー賞", { exact: true })).toBeVisible();
  await expect(page.getByText("基本情報技術者試験")).toHaveCount(0);

  const map = await loadTown(page);
  const room = page.getByRole("dialog");
  const count = page.getByLabel("獲得したスタンプ");
  const button = (name: string) => map.getByRole("button", { name: `${name}に入る` });
  const action = (name: string) => room.getByRole("button", { name, exact: true });
  async function enter(name: string) {
    await button(name).click();
    await expect(room.getByRole("heading", { name, exact: true })).toBeVisible();
  }
  async function leave() {
    await action("街に戻る").click();
    await expect(room).toBeHidden();
  }

  await expect(page.locator(".pv-map-time")).toHaveText(/昼.*夏.*山笠まつり/);
  await map.focus();
  await page.keyboard.down("a");
  await page.waitForTimeout(720);
  await page.keyboard.up("a");
  await page.keyboard.down("ArrowUp");
  await page.waitForTimeout(720);
  await page.keyboard.up("ArrowUp");
  await expect(page.locator(".pv-town-prompt")).toContainText("山小屋・神社");
  await page.keyboard.press("e");
  await expect(room.getByRole("heading", { name: "山小屋・神社" })).toBeVisible();
  await expect(room.getByText(/7月の山笠まつり/)).toBeVisible();
  await action("提灯を灯す").click();
  await expect(action("提灯を消す")).toHaveAttribute("aria-pressed", "true");
  await action("飾り山笠").click();
  await expectImage(room.getByAltText(/背の高い飾り山笠/));
  await action("町の風景").click();
  await expectImage(room.getByAltText(/参加者と山笠が通りを進む/));
  await page.keyboard.press("Escape");
  await expect(room).toBeHidden();
  await expect(map).toBeFocused();
  await expect(page.locator(".pv-town-prompt")).toContainText("山小屋・神社");

  await enter("ガレージ");
  const bmw = action("BMW M4のシャッターを開く");
  const ninja = action("Kawasaki Ninja 400のシャッターを開く");
  await expect(bmw).toHaveAttribute("aria-expanded", "false");
  await bmw.click();
  await expect(room.getByText(/MFゴースト/)).toBeVisible();
  await expect(ninja).toHaveAttribute("aria-expanded", "false");
  await expectImage(room.getByAltText(/白いBMW M4/));
  await ninja.click();
  await expect(room.getByText(/以前からKawasakiのNinjaシリーズが好き/)).toBeVisible();
  await expectImage(room.getByAltText(/黒と緑のKawasaki/));
  await expect(room.getByRole("link", { name: "CC BY-SA 4.0" })).toHaveCount(2);
  await action("BMW M4のシャッターを閉じる").click();
  await expect(ninja).toHaveCount(0);
  await expect(action("Kawasaki Ninja 400のシャッターを閉じる")).toHaveAttribute("aria-expanded", "true");
  await leave();

  await enter("自宅");
  await action("デスクのPC").click();
  await expectImage(room.getByAltText(/開発に取り組む占部駿祐/));
  await action("本棚").click();
  await expect(room.getByRole("heading", { name: "ものづくりで大切にしていること" })).toBeVisible();
  await action("アルバム").click();
  await expectImage(room.getByAltText(/韓国料理/));
  await leave();

  await enter("野球場");
  await room.getByRole("button", { name: /観戦チケット/ }).click();
  await expect(room.getByText(/福岡ソフトバンクホークスを応援/)).toBeVisible();
  await expect(room.getByText(/球場全体が一体となって喜ぶ瞬間/)).toBeVisible();
  await action("試合中のグラウンド").click();
  await expectImage(room.getByAltText(/選手が守備についた/));
  await action("ユニフォーム展示").click();
  await expectImage(room.getByAltText(/背番号6/));
  await expect(room.getByRole("heading", { name: /今宮健太選手/ })).toBeVisible();
  await expect(room.getByText(/今宮選手の守備に注目/)).toBeVisible();
  await leave();

  await enter("開発研究所");
  await action("開発PCの電源").click();
  await expectImage(room.getByAltText("IntelliFlow のワークスペース画面"));
  await action("トップページ").click();
  await expectImage(room.getByAltText("IntelliFlow のトップページ"));
  await action("JobPath").click();
  await expect(room.getByRole("heading", { name: "JobPath" })).toBeVisible();
  await expect(room.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/Shunnsuke-cloud/JobPath");
  await expect(room.getByText("Next.js / TypeScript / Supabase / GSAP", { exact: true })).toBeVisible();
  await leave();

  await enter("学校");
  await action("トロフィーケース").click();
  await expect(room.getByRole("heading", { name: "JPHACKS 2026 福岡B会場 スポンサー賞" })).toBeVisible();
  await leave();

  await enter("ゲームセンター");
  const power = action("ゲーム筐体の電源");
  await expect(power).toHaveAttribute("aria-pressed", "false");
  await power.click();
  await expect(room.locator("#pv-cabinet-screen")).toContainText("Overwatch");
  await action("Path of Exile 2").click();
  await expect(room.locator("#pv-cabinet-screen")).toContainText("Path of Exile 2");
  await power.click();
  await expect(room.locator("#pv-cabinet-screen")).toHaveText("電源オフ");
  await leave();

  await enter("建設現場");
  await action("キャリアの設計図").click();
  await expect(room.getByRole("heading", { name: "これからの目標" })).toBeVisible();
  await action("街に戻る").click();
  await expect(room.getByRole("heading", { name: "名誉市民証" })).toBeVisible();
  const download = page.waitForEvent("download");
  await action("PNG画像を保存").click();
  expect((await download).suggestedFilename()).toBe("urabe-town-certificate.png");
  await leave();
  await expect(count).toHaveText(/8\s*\/\s*8/);
  await page.reload();
  await loadTown(page);
  await expect(count).toHaveText(/8\s*\/\s*8/);
  await page.getByRole("button", { name: "冬", exact: true }).click();
  await page.getByRole("button", { name: "夜", exact: true }).click();
  await expect(page.locator(".pv-map-time")).toHaveText(/夜.*冬/);
  await expect(page.locator(".pv-festival-status")).toHaveCount(0);
  await page.getByRole("button", { name: "探索記録をリセット" }).click();
  await expect(count).toHaveText(/0\s*\/\s*8/);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect(page.locator(".pv-odometer")).toHaveText(/100/);
  await expect(page.locator(".pv-gauge-section")).toHaveText("フッター");
  await expect(page.locator(".pv-gauge-needle")).toHaveCSS("--needle", "135deg");
  await page.getByRole("button", { name: "メーターを最小化" }).click();
  await expect(page.locator("#pv-gauge-face")).toBeHidden();
  await page.getByRole("button", { name: "ページの先頭へ", exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  expect(errors).toEqual([]);
});

test.describe("touch and responsive layout", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });

  test("mobile navigation, town controls and dialogs fit the viewport", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "街を歩いてみる" }).tap();
    const map = await loadTown(page);
    let gauge = await page.locator(".pv-gauge").boundingBox();
    expect(gauge?.y).toBe(0);
    const pad = page.getByRole("button", { name: "左へ移動" });
    await pad.tap();
    const padBox = await pad.boundingBox();
    gauge = await page.locator(".pv-gauge").boundingBox();
    expect(padBox!.y).toBeGreaterThanOrEqual(gauge!.y + gauge!.height);
    await map.getByRole("button", { name: "ガレージに入る" }).tap();
    const room = page.getByRole("dialog", { name: "ガレージ" });
    await room.getByRole("button", { name: "BMW M4のシャッターを開く" }).tap();
    await expectImage(room.getByAltText(/白いBMW M4/));
    const bounds = await room.boundingBox();
    expect(bounds!.x).toBeGreaterThan(0);
    expect(bounds!.width).toBeLessThan(390);
    await room.getByRole("button", { name: "街に戻る" }).tap();
    await expect(room).toBeHidden();
    for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1280, height: 800 }, { width: 1440, height: 900 }]) {
      await page.setViewportSize(viewport);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
    }
    await page.getByRole("link", { name: "連絡先", exact: true }).tap();
    const contact = page.getByRole("region", { name: "連絡先" });
    await expect(contact.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/Shunnsuke-cloud");
  });
});
