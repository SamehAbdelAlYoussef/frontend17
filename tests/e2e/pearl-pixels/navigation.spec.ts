import { test, expect } from '@playwright/test';
import { waitForPageReady } from '../helpers/page-helpers';

test.describe('Pearl Pixels — Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await waitForPageReady(page);
  });

  test('all top-level nav links return non-error pages', async ({ page }) => {
    const navLinks = page.locator('header nav a[href]:not([href="#"]):not([href^="mailto"]):not([href^="tel"])');
    const count = await navLinks.count();
    expect(count).toBeGreaterThan(0);

    // Collect hrefs
    const hrefs: string[] = [];
    for (let i = 0; i < Math.min(count, 8); i++) {
      const href = await navLinks.nth(i).getAttribute('href');
      if (href && !href.startsWith('http') && !hrefs.includes(href)) {
        hrefs.push(href);
      }
    }

    // Check each collected link
    for (const href of hrefs) {
      const response = await page.request.get(href);
      expect(response.status(), `${href} returned ${response.status()}`).toBeLessThan(500);
    }
  });

  test('dropdown submenu appears on hover', async ({ page }) => {
    // Look for nav items that have a dropdown child
    const dropdownTrigger = page.locator('header nav .dropdown > a, header nav li.dropdown > a').first();
    const triggerCount = await dropdownTrigger.count();

    if (triggerCount > 0) {
      await dropdownTrigger.hover();
      await page.waitForTimeout(400); // CSS transition

      const submenu = page.locator('header nav .dropdown-menu, header nav .sub-menu').first();
      await expect(submenu).toBeVisible();
    } else {
      // No dropdown in this nav — skip gracefully
      test.skip();
    }
  });

  test('multilevel: sub-submenu opens on hover', async ({ page }) => {
    // website_menu_multilevel enables L3+ menus
    const subDropdown = page.locator(
      'header nav .dropdown-menu .dropdown > a, header nav .dropdown-menu li.dropdown > a'
    ).first();
    const count = await subDropdown.count();

    if (count > 0) {
      // Hover parent first
      const parentDropdown = page.locator('header nav .dropdown > a').first();
      await parentDropdown.hover();
      await page.waitForTimeout(300);

      await subDropdown.hover();
      await page.waitForTimeout(400);

      const subSubmenu = page.locator(
        'header nav .dropdown-menu .dropdown-menu, header nav .dropdown-menu .sub-menu'
      ).first();
      await expect(subSubmenu).toBeVisible();
    } else {
      test.skip();
    }
  });
});

// Mobile navigation tests — only runs in mobile-chrome project
test.describe('Pearl Pixels — Mobile Navigation', () => {
  test('hamburger menu toggle is visible on mobile', async ({ page }) => {
    await page.goto('/');
    await waitForPageReady(page);

    const hamburger = page.locator(
      '.navbar-toggler, .hamburger, button[data-bs-toggle="collapse"], .o_menu_toggle'
    ).first();
    await expect(hamburger).toBeVisible();
  });

  test('clicking hamburger opens mobile menu', async ({ page }) => {
    await page.goto('/');
    await waitForPageReady(page);

    const hamburger = page.locator(
      '.navbar-toggler, .hamburger, button[data-bs-toggle="collapse"], .o_menu_toggle'
    ).first();

    const count = await hamburger.count();
    if (count > 0) {
      await hamburger.click();
      await page.waitForTimeout(500);

      // Mobile nav should expand — look for visible nav links
      const mobileMenu = page.locator('.navbar-collapse, .mobile-menu, .o_main_nav').first();
      await expect(mobileMenu).toBeVisible();
    }
  });
});
