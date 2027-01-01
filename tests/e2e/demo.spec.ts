import { expect, test } from '@playwright/test';

test.use({
  viewport: { width: 1280, height: 720 },
  video: { mode: 'on', size: { width: 1280, height: 720 } },
});

test('records the public site with sample content', async ({ page }) => {
  await page.route('**/api/subscribers', async (route) => {
    await route.fulfill({ status: 202, body: '' });
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Overclocked' })).toBeVisible();
  await expect(page.getByText('The Boiler Yard')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Cold Boot' })).toBeVisible();
  await page.waitForTimeout(1000);

  for (const section of ['tour', 'band', 'albums', 'mailing-list']) {
    await page.locator(`#${section}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(1400);
  }

  await page.getByLabel('Email address').fill('fan@example.test');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Join the list' }).click();
  await expect(page.getByRole('status')).toContainText('Check your inbox');
  await page.waitForTimeout(1500);
});
