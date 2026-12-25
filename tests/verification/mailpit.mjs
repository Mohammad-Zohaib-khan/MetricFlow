import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { chromium } from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3100';
assert.equal(new URL(baseURL).hostname, 'localhost');
const username = 'mail-' + randomUUID().slice(0, 10);
const email = username + '@example.org';
const password = randomUUID(),
  next = randomUUID();
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ baseURL });
  const post = async (path, data, token) =>
    page.request.post('/api/auth/' + path, {
      data,
      headers: token ? { Authorization: 'Bearer ' + token } : {},
    });
  async function link(subject) {
    const base = 'http://localhost:8025/api/v1/';
    for (let n = 0; n < 25; n++) {
      const { messages } = await (await fetch(base + 'messages')).json();
      const msg = messages.find(
        m => m.Subject.startsWith(subject) && m.To.some(t => t.Address === email),
      );
      if (msg) {
        const { Text } = await (await fetch(base + 'message/' + msg.ID)).json();
        const url = new URL(Text.match(/https?:\/\/\S+/)[0]);
        assert.equal(url.origin, baseURL);
        return url;
      }
      await page.waitForTimeout(400);
    }
    throw Error('No matching Mailpit message');
  }
  await page.goto('/register');
  const inputs = page.locator('input:visible');
  for (const [i, value] of [username, email, password].entries()) await inputs.nth(i).fill(value);
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.getByText(/Check your email/).waitFor();
  assert.equal((await post('login', { username, password })).status(), 401);
  const verification = await link('Verify');
  await page.goto(verification.href);
  await page.getByText(/has been verified/).waitFor();
  assert.equal(
    (
      await post('verify-email/confirm', { token: verification.searchParams.get('token') })
    ).status(),
    400,
  );
  await page.goto('/login');
  await inputs.nth(0).fill(username);
  await inputs.nth(1).fill(password);
  await page.locator('[data-test=button-submit]').click();
  await page.waitForURL('**/websites');
  const original = await page.evaluate(() => JSON.parse(localStorage.getItem('umami.auth')));
  assert.equal((await (await post('verify', {}, original)).json()).role, 'user');
  console.log(
    'PASS registration, pre-verification denial, Mailpit link, replay denial, browser sign-in and role',
  );
  const fresh = await browser.newPage({ baseURL });
  await fresh.goto('/forgot-password');
  await fresh.locator('input').fill(email);
  await fresh.getByRole('button', { name: 'Send reset link' }).click();
  await fresh.getByText(/reset instructions/).waitFor();
  const reset = await link('Reset');
  await fresh.goto(reset.href);
  await fresh.locator('input').fill(next);
  await fresh.getByRole('button', { name: 'Update password' }).click();
  await fresh.getByText(/Password updated/).waitFor();
  assert.equal(
    (
      await post('password-recovery/confirm', { token: reset.searchParams.get('token'), password })
    ).status(),
    400,
  );
  assert.equal((await post('verify', {}, original)).status(), 401);
  assert.equal((await post('login', { username, password })).status(), 401);
  assert.equal((await post('login', { username, password: next })).status(), 200);
  console.log(
    'PASS reset email, browser update, replay denial, session invalidation, old rejected, new accepted',
  );
} finally {
  await browser.close();
}
