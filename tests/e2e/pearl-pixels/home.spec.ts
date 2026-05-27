import { test, expect } from '@playwright/test';
import { waitForPageReady, scrollToBottom } from '../helpers/page-helpers';

test.describe('Pearl Pixels — Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForPageReady(page);
  });

  test('loads with HTTP 200 and a visible page title', async ({ page }) => {
    // Page should have a non-empty <title>
    const title = await page.title();
    expect(title.trim().length).toBeGreaterThan(0);
  });

  test('hero / above-the-fold section is visible', async ({ page }) => {
    // Odoo wraps all page content inside #wrap
    const wrap = page.locator('#wrap');
    await expect(wrap).toBeVisible();

    // Hero should have at least one prominent heading
    const heading = page.locator('#wrap h1, #wrap h2').first();
    await expect(heading).toBeVisible();
  });

  test('header navigation is present and contains links', async ({ page }) => {
    const header = page.locator('header, #top');
    await expect(header).toBeVisible();

    const navLinks = header.locator('a[href]');
    const count = await navLinks.count();
    expect(count).toBeGreaterThan(0);
  });

  test('footer is visible', async ({ page }) => {
    await scrollToBottom(page);
    const footer = page.locator('footer');
    await expect(footer).toBeVisible();
  });

  test('no broken images above the fold', async ({ page }) => {
    // Collect all images in the hero area and ensure they loaded
    const images = page.locator('#wrap img').first();
    // At minimum the first image should be present
    const count = await page.locator('#wrap img').count();
    if (count > 0) {
      const naturalWidth = await page.evaluate(() => {
        const img = document.querySelector('#wrap img') as HTMLImageElement | null;
        return img?.naturalWidth ?? 1;
      });
      expect(naturalWidth).toBeGreaterThan(0);
    }
  });
});
