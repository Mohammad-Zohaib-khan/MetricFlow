import { createHash } from 'node:crypto';
import { afterEach, expect, test, vi } from 'vitest';
import { POST } from './start/route';
import { GET } from './callback/route';

const db = vi.hoisted(() => ({
  authToken: { create: vi.fn(), deleteMany: vi.fn() },
  user: { findUnique: vi.fn(), findFirst: vi.fn(), create: vi.fn() },
  twoFactorAuth: { findUnique: vi.fn() },
}));
vi.mock('@/lib/prisma', () => ({ default: { client: db } }));
vi.mock('@/lib/auth', () => ({ createSessionToken: () => 'test-session' }));
vi.mock('@/lib/two-factor/policy', () => ({ getTwoFactorRequiredReason: () => null }));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});
const base = 'http://localhost:3100';
async function start() {
  vi.stubEnv('APP_URL', base);
  vi.stubEnv('GOOGLE_CLIENT_ID', 'test');
  vi.stubEnv('GOOGLE_CLIENT_SECRET', 'test');
  vi.stubEnv('GOOGLE_REDIRECT_URI', '');
  const response = await POST();
  const params = new URL((await response.json()).url).searchParams;
  const cookie = response.headers.get('set-cookie')!.split(';')[0];
  const verifier = cookie.split('=')[1];
  expect(params.get('response_type')).toBe('code');
  expect(params.get('redirect_uri')).toBe(base + '/api/auth/google/callback');
  expect(params.get('code_challenge_method')).toBe('S256');
  expect(params.get('code_challenge')).toBe(
    createHash('sha256').update(verifier).digest('base64url'),
  );
  let stored = db.authToken.create.mock.calls[0][0].data.tokenHash;
  db.authToken.deleteMany.mockImplementation(({ where }) => {
    if (where.tokenHash !== stored) return { count: 0 };
    stored = null;
    return { count: 1 };
  });
  const url = base + '/api/auth/google/callback?code=example&state=' + params.get('state');
  return { url, verifier, request: new Request(url, { headers: { cookie } }) };
}
const identity = { sub: 'subject', email: 'person@example.org', email_verified: true };
function google(profile: object) {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ access_token: 'test' }))
    .mockResolvedValueOnce(Response.json(profile));
  vi.stubGlobal('fetch', fetch);
  return fetch;
}
test('browser-bound one-time state and PKCE issue a standard session', async () => {
  const { url, request, verifier } = await start();
  const fetch = google(identity);
  expect((await GET(new Request(url))).headers.get('location')).toContain('invalid');
  expect(
    (await GET(new Request(url + 'x', { headers: request.headers }))).headers.get('location'),
  ).toContain('invalid');
  expect(fetch).not.toHaveBeenCalled();
  db.user.create.mockImplementation(({ data }) => data);
  expect((await GET(request)).headers.get('location')).toContain('#token=test-session');
  expect(fetch.mock.calls[0][1].body.get('code_verifier')).toBe(verifier);
  expect(db.user.create.mock.calls[0][0].data).toMatchObject({
    role: 'user',
    googleSub: 'subject',
  });
  expect((await GET(request)).headers.get('location')).toContain('invalid');
  expect(fetch).toHaveBeenCalledTimes(2);
});
test.each([{ ...identity, email_verified: false }, { ...identity, sub: '' }, identity])(
  'reject invalid identity or email collision %o',
  async profile => {
    const { request } = await start();
    google(profile);
    db.user.findFirst.mockResolvedValue({ role: 'admin' });
    expect((await GET(request)).headers.get('location')).toContain('invalid');
    expect(db.user.create).not.toHaveBeenCalled();
  },
);
test('reject provider errors', async () => {
  const { request } = await start();
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error()));
  expect((await GET(request)).headers.get('location')).toContain('invalid');
});
