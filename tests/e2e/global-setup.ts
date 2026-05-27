import { chromium, FullConfig } from '@playwright/test';
import path from 'path';
import fs from 'fs';

const STATE_FILE = path.join(__dirname, '.auth-state.json');

/**
 * Global setup: authenticate once before all tests.
 * Saves session to .auth-state.json for reuse.
 * If credentials are missing, writes an empty state (public-only tests).
 */
async function globalSetup(config: FullConfig) {
  const baseURL = process.env.ODOO_BASE_URL ?? 'https://multi-theming-stage.odoo.com';
  const email = process.env.ODOO_ADMIN_EMAIL;
  const password = process.env.ODOO_ADMIN_PASSWORD;

  if (!email || !password) {
    console.log('[global-setup] No credentials set — running as public user');
    fs.writeFileSync(STATE_FILE, JSON.stringify({ cookies: [], origins: [] }));
    return;
  }

  const browser = await chromium.launch();
  const context = await browser.newContext({ baseURL });
  const page = await context.newPage();

  // POST to Odoo JSON-RPC authenticate endpoint
  const res = await page.request.post(`${baseURL}/web/session/authenticate`, {
    data: {
      jsonrpc: '2.0',
      method: 'call',
      params: { db: false, login: email, password },
    },
    headers: { 'Content-Type': 'application/json' },
  });

  const body = await res.json();
  if (body?.result?.uid) {
    console.log(`[global-setup] Authenticated as uid=${body.result.uid}`);
    await context.storageState({ path: STATE_FILE });
  } else {
    console.warn('[global-setup] Authentication failed:', body?.error?.data?.message ?? 'unknown');
    fs.writeFileSync(STATE_FILE, JSON.stringify({ cookies: [], origins: [] }));
  }

  await browser.close();
}

export default globalSetup;
