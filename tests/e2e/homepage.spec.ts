import { expect, test } from '@playwright/test';

test('homepage reflows to small screens without a tracking cookie', async ({ page, context }) => {
  await page.goto('/');

  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const pageWidth = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
    }));
    expect(pageWidth.document).toBeLessThanOrEqual(pageWidth.viewport);
  }

  expect(await context.cookies()).toEqual([]);
});
