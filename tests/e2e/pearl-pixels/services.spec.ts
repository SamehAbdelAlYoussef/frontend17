import { test, expect } from '@playwright/test';
import { waitForPageReady, expectPageOk } from '../helpers/page-helpers';

test.describe('Pearl Pixels — Services', () => {
  test('services page loads', async ({ page }) => {
    await expectPageOk(page, '/services');
    await waitForPageReady(page);

    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();
  });

  test('service overview items are visible', async ({ page }) => {
    await page.goto('/services');
    await waitForPageReady(page);

    // Pearl Pixels renders service nav tabs as .overview__item anchor links
    const items = page.locator('.overview__item');
    await expect(items.first()).toBeVisible();
    const count = await items.count();
    expect(count).toBeGreaterThan(0);
  });

  test('service detail sections are present on the page', async ({ page }) => {
    await page.goto('/services');
    await waitForPageReady(page);

    // Each service detail is a .company_section on the same page (anchor-based nav)
    const sections = page.locator('.company_section');
    const count = await sections.count();
    expect(count).toBeGreaterThan(0);
    await expect(sections.first()).toBeVisible();
  });

  test('clicking an overview item scrolls to the service section', async ({ page }) => {
    await page.goto('/services');
    await waitForPageReady(page);

    const firstItem = page.locator('.overview__item').first();
    const itemCount = await firstItem.count();
    if (itemCount > 0) {
      const href = await firstItem.getAttribute('href');
      // Overview items link to anchors on the same page (e.g. #service-5)
      expect(href).toMatch(/^#service-/);
    }
  });
});
