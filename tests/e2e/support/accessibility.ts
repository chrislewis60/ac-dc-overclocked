import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

export async function expectNoSeriousAccessibilityIssues(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).analyze();
  const serious = results.violations.filter(
    (violation) => violation.impact === 'serious' || violation.impact === 'critical',
  );
  if (serious.length > 0) {
    throw new Error(
      serious
        .map(({ id, help, nodes }) => `${id}: ${help} (${nodes.length} affected nodes)`)
        .join('\n'),
    );
  }
}
