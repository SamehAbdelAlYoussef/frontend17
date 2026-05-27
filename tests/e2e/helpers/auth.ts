import { Page, Browser, BrowserContext } from '@playwright/test';
import path from 'path';
import fs from 'fs';

const STATE_FILE = path.join(__dirname, '../.auth-state.json');

/**
 * Authenticate as admin via Odoo's JSON-RPC session endpoint.
 * Uses ODOO_ADMIN_EMAIL and ODOO_ADMIN_PASSWORD env vars.
 * Falls back gracefully if credentials are not set (public-only tests).
 */
export async function loginAsAdmin(page: Page): Promise<boolean> {
  const email = process.env.ODOO_ADMIN_EMAIL;
  const password = process.env.ODOO_ADMIN_PASSWORD;

  if (!email || !password) {
    console.warn('[auth] ODOO_ADMIN_EMAIL / ODOO_ADMIN_PASSWORD not set — skipping login');
    return false;
  }

  const baseURL = process.env.ODOO_BASE_URL ?? 'https://multi-theming-stage.odoo.com';

  const response = await page.request.post(`${baseURL}/web/session/authenticate`, {
    data: {
      jsonrpc: '2.0',
      method: 'call',
      params: {
        db: false, // Odoo.sh auto-selects db
        login: email,
        password,
      },
    },
    headers: { 'Content-Type': 'application/json' },
  });

  const body = await response.json();
  if (body?.result?.uid) {
    return true;
  }

  console.warn('[auth] Login failed:', body?.error?.data?.message ?? 'unknown error');
  return false;
}

/**
 * Save authenticated browser storage state to a file for reuse across tests.
 * Call once in a global setup file if you need admin session in multiple specs.
 */
export async function saveAdminSession(context: BrowserContext): Promise<void> {
  await context.storageState({ path: STATE_FILE });
}

/** Returns the path to the saved auth state file, or undefined if it doesn't exist. */
export function getStoredAuthState(): string | undefined {
  return fs.existsSync(STATE_FILE) ? STATE_FILE : undefined;
}
