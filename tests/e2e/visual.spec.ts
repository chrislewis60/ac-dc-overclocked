import { expect, test } from '@playwright/test';

for (const [name, width] of [
  ['mobile', 390],
  ['desktop', 1280],
] as const) {
  test(`homepage matches the ${name} baseline`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.getByText('The Boiler Yard')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Cold Boot' })).toBeVisible();
    await page.locator('#mailing-list').scrollIntoViewIfNeeded();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        Array.from(document.images, async (image) => {
          image.loading = 'eager';
          if (!image.complete) {
            await new Promise<void>((resolve, reject) => {
              image.addEventListener('load', () => resolve(), { once: true });
              image.addEventListener('error', () => reject(new Error('Image failed to load')), {
                once: true,
              });
            });
          }
          if (image.naturalWidth === 0) throw new Error('Image failed to load');
        }),
      );
    });
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page).toHaveScreenshot(`homepage-${name}.png`, {
      fullPage: true,
      animations: 'disabled',
    });
  });
}
