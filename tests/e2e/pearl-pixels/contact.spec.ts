import { test, expect } from '@playwright/test';
import { waitForPageReady, expectPageOk } from '../helpers/page-helpers';

test.describe('Pearl Pixels — Contact Page', () => {
  // Pearl Pixels uses /contactus (Odoo default)
  const CONTACT_URL = '/contactus';

  test('contact page loads successfully', async ({ page }) => {
    await expectPageOk(page, CONTACT_URL);
    await waitForPageReady(page);

    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();
  });

  test('contact form is visible', async ({ page }) => {
    await page.goto(CONTACT_URL);
    await waitForPageReady(page);

    const form = page.locator('form.s_website_form');
    await expect(form).toBeVisible();
  });

  test('name and email fields are present', async ({ page }) => {
    await page.goto(CONTACT_URL);
    await waitForPageReady(page);

    const nameField = page.locator('input[name="contact_name"]');
    const emailField = page.locator('input[name="email_from"]');

    await expect(nameField).toBeVisible();
    await expect(emailField).toBeVisible();
  });

  test('phone and message fields are present', async ({ page }) => {
    await page.goto(CONTACT_URL);
    await waitForPageReady(page);

    const phoneField = page.locator('input[name="phone"]');
    const messageField = page.locator('textarea[name="description"]');

    await expect(phoneField).toBeVisible();
    await expect(messageField).toBeVisible();
  });

  test('submit button is visible', async ({ page }) => {
    await page.goto(CONTACT_URL);
    await waitForPageReady(page);

    // Pearl Pixels uses an <a> with class s_website_form_send as the submit trigger
    const submitBtn = page.locator('.s_website_form_send');
    await expect(submitBtn).toBeVisible();
  });

  test('submitting empty form stays on contact page', async ({ page }) => {
    await page.goto(CONTACT_URL);
    await waitForPageReady(page);

    const submitBtn = page.locator('.s_website_form_send').first();
    const count = await submitBtn.count();
    if (count > 0) {
      await submitBtn.click();
      await page.waitForTimeout(1_000);
      // Page must remain on the contact URL (client-side validation blocks submission)
      expect(page.url()).toMatch(/contactus/i);
    }
  });
});
