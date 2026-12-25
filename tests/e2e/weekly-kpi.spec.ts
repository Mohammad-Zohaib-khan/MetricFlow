import { expect, test } from '@playwright/test';
import { authHeaders, loginViaApi, umamiUser } from './helpers';

test.describe('MetricFlow weekly KPI', () => {
  test('opens the weekly report and renders KPI states', async ({ page }) => {
    await page.goto('/login');
    await page.getByTestId('input-username').locator('input').fill(umamiUser.username);
    await page.getByTestId('input-password').locator('input').fill(umamiUser.password);
    await page.getByTestId('button-submit').click();
    await expect(page).toHaveURL(/\/websites$/);

    const auth = await loginViaApi(page.request);
    const created = await page.request.post('/api/websites', {
      headers: authHeaders(auth),
      data: {
        name: 'MetricFlow Weekly KPI Test',
        domain: 'metricflow-weekly.example',
      },
    });
    expect(created.status()).toBe(200);
    const website = await created.json();

    await page.goto(`/websites/${website.id}/weekly-kpi`);
    await expect(page.getByText('Weekly KPI Summary')).toBeVisible();
    await expect(page.getByText('Completed-period selection')).toBeVisible();
    await expect(page.getByText('Visitors', { exact: true }).first()).toBeVisible();

    await page.screenshot({
      path: 'test-results/metricflow-weekly-kpi-light.png',
      fullPage: true,
    });

    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'dark');
    });
    await page.screenshot({
      path: 'test-results/metricflow-weekly-kpi-dark.png',
      fullPage: true,
    });

    await page.request.delete(`/api/websites/${website.id}`, {
      headers: authHeaders(auth),
    });
  });
});
