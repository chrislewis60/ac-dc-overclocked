import { expect, test } from '@playwright/test';
import { expectNoSeriousAccessibilityIssues } from './support/accessibility.js';

test('admin signs in by keyboard, publishes a show and can end the session', async ({ page }) => {
  await page.goto('/admin');
  await expect(page.getByRole('heading', { name: 'Admin sign in' })).toBeVisible();
  await expectNoSeriousAccessibilityIssues(page);

  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.type('e2e-admin@example.test');
  await page.keyboard.press('Tab');
  await page.keyboard.type('e2e-only-password-not-used-outside-tests');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');

  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
  await expectNoSeriousAccessibilityIssues(page);
  await page.getByRole('link', { name: 'Shows' }).click();
  await expect(page.getByRole('heading', { name: 'Shows', exact: true })).toBeVisible();
  await expectNoSeriousAccessibilityIssues(page);
  await page.getByLabel('URL slug').fill('glasgow-e2e');
  await page.getByLabel('City', { exact: true }).fill('Glasgow');
  await page.getByLabel('Country code').fill('GB');
  await page.getByLabel('Venue', { exact: true }).fill('The Boiler Yard');
  await page.getByLabel('Show starts (venue local time)').fill('2027-03-12T19:30');
  await page.getByLabel('Doors open (venue local time)').fill('2027-03-12T18:30');
  await page.getByLabel('IANA time zone').fill('Europe/London');
  await page.getByLabel('Publication state').selectOption('published');
  await page.getByLabel('General sale opens (your local time)').fill('2027-03-01T09:00');
  await page.getByRole('button', { name: 'Add ticket type' }).click();
  await page.getByLabel('Name', { exact: true }).fill('Standing');
  await page.getByLabel('Price (minor currency units)').fill('3500');
  await page.getByLabel('Capacity').fill('100');
  await page.getByLabel('Maximum per order').fill('6');
  await page.getByRole('button', { name: 'Save show' }).click();

  await expect(page.getByText('Show saved.')).toBeVisible();
  await expect(page.getByText('Glasgow — The Boiler Yard')).toBeVisible();
  await page.goto('/');
  await expect(page.getByText('The Boiler Yard')).toBeVisible();

  await page.goto('/admin');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Admin sign in' })).toBeVisible();
  await page.goto('/admin');
  await expect(page.getByRole('heading', { name: 'Admin sign in' })).toBeVisible();
});
