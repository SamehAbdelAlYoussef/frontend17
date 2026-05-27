import { Page, Locator } from '@playwright/test';

/**
 * Wait for an Odoo page to finish loading:
 * - Network is idle
 * - Odoo's loading spinner (.o_loading) is gone (if it appeared)
 */
export async function waitForPageReady(page: Page): Promise<void> {
  await page.waitForLoadState('networkidle');
  // Dismiss Odoo loading spinner if present
  const spinner = page.locator('.o_loading');
  try {
    await spinner.waitFor({ state: 'hidden', timeout: 10_000 });
  } catch {
    // Spinner may not exist on public pages — that's fine
  }
}

/**
 * Scroll the page to the bottom to ensure lazy-loaded content (images, sections) loads.
 */
export async function scrollToBottom(page: Page): Promise<void> {
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }));
  await page.waitForTimeout(600);
}

/**
 * Return all visible top-level navigation links (anchors in <header> or <nav>).
 * Excludes hash-only links (#).
 */
export function getNavLinks(page: Page): Locator {
  return page.locator('header nav a[href], header a[href]').filter({
    hasNot: page.locator('[href="#"]'),
  });
}

/**
 * Assert that a page responds with HTTP 200 by navigating to `url`.
 * Returns the final URL after navigation (handles redirects).
 */
export async function expectPageOk(page: Page, url: string): Promise<string> {
  const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
  if (!response) throw new Error(`No response for ${url}`);
  const status = response.status();
  if (status >= 400) {
    throw new Error(`Expected 200 for ${url}, got ${status}`);
  }
  return page.url();
}
