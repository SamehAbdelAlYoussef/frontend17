import { test, expect } from '@playwright/test';
import { waitForPageReady, expectPageOk } from '../helpers/page-helpers';

test.describe('Pearl Pixels — Portfolio', () => {
  test('portfolio page loads', async ({ page }) => {
    await expectPageOk(page, '/portfolio');
    await waitForPageReady(page);

    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();
  });

  test('portfolio overview section is present', async ({ page }) => {
    await page.goto('/portfolio');
    await waitForPageReady(page);

    // The overview navigation sits inside #portfolio_overview
    const overview = page.locator('#portfolio_overview');
    await expect(overview).toBeVisible();
  });

  test('portfolio overview items are visible and link to anchors', async ({ page }) => {
    await page.goto('/portfolio');
    await waitForPageReady(page);

    // Pearl Pixels renders portfolio nav as .overview__item anchor links (#portfolio-N)
    const items = page.locator('.overview__item');
    await expect(items.first()).toBeVisible();
    const count = await items.count();
    expect(count).toBeGreaterThan(0);

    const firstHref = await items.first().getAttribute('href');
    expect(firstHref).toMatch(/^#portfolio-/);
  });

  test('portfolio company sections are rendered', async ({ page }) => {
    await page.goto('/portfolio');
    await waitForPageReady(page);

    // Each project detail is a .company_section on the same page
    const sections = page.locator('.company_section');
    const count = await sections.count();
    expect(count).toBeGreaterThan(0);
    await expect(sections.first()).toBeVisible();
  });

  test('portfolio page contains images', async ({ page }) => {
    await page.goto('/portfolio');
    await waitForPageReady(page);

    const images = page.locator('#wrap img');
    const count = await images.count();
    expect(count).toBeGreaterThan(0);
  });
});
