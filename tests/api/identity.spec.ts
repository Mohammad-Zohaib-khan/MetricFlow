import { randomUUID } from 'node:crypto';
import { expect, test } from './fixtures';

test('rejects invalid Google callbacks and handles provider configuration', async ({ api }) => {
  const start = await api.post('/api/auth/google/start');
  if (start.status === 200) {
    const params = new URL(start.body.url).searchParams;
    expect(params.get('response_type')).toBe('code');
    expect(params.get('code_challenge_method')).toBe('S256');
  } else {
    expect(start.status).toBe(400);
    expect(start.body.error.message).toContain('not configured');
  }
  const callback = await api.get('/api/auth/google/callback', {
    params: { code: 'invalid', state: randomUUID() },
    maxRedirects: 0,
  });
  expect(callback.status).toBe(302);
  expect(callback.headers.location).toMatch(/\/login\?oauth=invalid$/);
});
test('registration requires verification and recovery rejects invalid links', async ({
  api,
  admin,
}) => {
  const username = 'mail-' + randomUUID().slice(0, 10);
  const credentials = { username, password: randomUUID() };
  const result = await api.post('/api/auth/register', {
    ...credentials,
    email: username + '@example.org',
    role: 'admin',
  });
  expect(result.status).toBe(200);
  expect(result.body).toEqual({ ok: true });
  const users = await admin.get('/api/admin/users', { params: { search: username } });
  expect(users.body.data[0]).toMatchObject({ username, role: 'user' });
  expect((await api.post('/api/auth/login', credentials)).status).toBe(401);
  for (const flow of ['verify-email', 'password-recovery']) {
    expect((await api.post('/api/auth/' + flow + '/request', { username })).body).toEqual({
      ok: true,
    });
    expect(
      (
        await api.post('/api/auth/' + flow + '/confirm', {
          token: randomUUID(),
          password: randomUUID(),
        })
      ).status,
    ).toBe(400);
  }
});
