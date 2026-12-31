import { expect, test } from '@playwright/test';
import { expectNoSeriousAccessibilityIssues } from './support/accessibility.js';

test('homepage loads, skip link works and has no serious accessibility issues', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Overclocked/);

  const skipLink = page.getByRole('link', { name: 'Skip to content' });
  await expect(skipLink).toHaveAttribute('href', '#main');
  await skipLink.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  await expect(page.locator('#main')).toBeVisible();

  await expectNoSeriousAccessibilityIssues(page);
});
