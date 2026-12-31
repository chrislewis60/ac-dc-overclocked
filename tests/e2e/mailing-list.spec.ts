import { expect, test } from '@playwright/test';

test('visitor can join the mailing list using only the keyboard', async ({ page }) => {
  await page.route('**/api/subscribers', async (route) => {
    await route.fulfill({ status: 202, body: '' });
  });
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/');

  const email = page.getByLabel('Email address');
  await email.focus();
  await page.keyboard.type('fan@example.test');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');

  await expect(page.locator('.signup-form').getByRole('status')).toContainText('Check your inbox');
  expect(await page.context().cookies()).toEqual([]);
});
