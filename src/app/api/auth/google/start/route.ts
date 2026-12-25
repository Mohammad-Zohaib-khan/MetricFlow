import crypto from 'node:crypto';
import prisma from '@/lib/prisma';
import { json, badRequest } from '@/lib/response';

export async function POST() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const base = process.env.APP_URL || 'http://localhost:3100';
  const redirectUri = base + '/api/auth/google/callback';
  if (
    !clientId ||
    !process.env.GOOGLE_CLIENT_SECRET ||
    (process.env.GOOGLE_REDIRECT_URI && redirectUri !== process.env.GOOGLE_REDIRECT_URI)
  ) {
    return badRequest({ message: 'Google OAuth is not configured.' });
  }

  const state = crypto.randomBytes(32).toString('base64url');
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  await prisma.client.authToken.create({
    data: {
      id: crypto.randomUUID(),
      type: 'google-state',
      expiresAt: new Date(Date.now() + 600000),
      tokenHash: crypto
        .createHash('sha256')
        .update(state + ':' + codeVerifier)
        .digest('hex'),
    },
  });
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  });

  const response = json({
    url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
  });
  response.headers.set(
    'Set-Cookie',
    'mf_pkce=' +
      codeVerifier +
      '; HttpOnly; SameSite=Lax; Path=/api/auth/google/callback; Max-Age=600' +
      (base.startsWith('https:') ? '; Secure' : ''),
  );
  return response;
}
