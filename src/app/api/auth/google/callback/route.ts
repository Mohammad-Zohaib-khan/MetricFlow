import crypto from 'node:crypto';
import prisma from '@/lib/prisma';
import { getTwoFactorRequiredReason } from '@/lib/two-factor/policy';
import { z } from 'zod';
import { createSessionToken } from '@/lib/auth';
import { uuid } from '@/lib/crypto';
import { ROLES } from '@/lib/constants';
import { hashPassword } from '@/lib/password';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');

  const base = process.env.APP_URL || 'http://localhost:3100';
  const invalid = () => Response.redirect(base + '/login?oauth=invalid', 302);
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri = base + '/api/auth/google/callback';
  const codeVerifier = request.headers
    .get('cookie')
    ?.match(/(?:^|; *)mf_pkce=([\w-]{43})(?:;|$)/)?.[1];
  if (
    !code ||
    !state ||
    !codeVerifier ||
    !clientId ||
    !clientSecret ||
    url.searchParams.has('error')
  )
    return invalid();
  try {
    const claim = await prisma.client.authToken.deleteMany({
      where: {
        type: 'google-state',
        expiresAt: { gt: new Date() },
        tokenHash: crypto
          .createHash('sha256')
          .update(state + ':' + codeVerifier)
          .digest('hex'),
      },
    });
    if (claim.count !== 1) return invalid();
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
        code_verifier: codeVerifier,
      }),
    });

    if (!tokenResponse.ok) {
      return invalid();
    }

    const tokenData = (await tokenResponse.json()) as { access_token: string };
    if (!tokenData.access_token) return invalid();
    const profileResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });
    if (!profileResponse.ok) {
      return invalid();
    }

    const profile = (await profileResponse.json()) as {
      sub: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };
    if (
      typeof profile.sub !== 'string' ||
      !profile.sub.trim() ||
      !z.email().safeParse(profile.email).success ||
      profile.email_verified !== true
    )
      return invalid();
    const email = profile.email.toLowerCase();
    let user = await prisma.client.user.findUnique({ where: { googleSub: profile.sub } });
    if (user && (user.deletedAt || user.email !== email || !user.emailVerifiedAt)) return invalid();
    if (!user) {
      if (await prisma.client.user.findFirst({ where: { OR: [{ email }, { username: email }] } }))
        return invalid();
      user = await prisma.client.user.create({
        data: {
          id: uuid(),
          username: profile.email.toLowerCase(),
          email: profile.email.toLowerCase(),
          emailVerifiedAt: new Date(),
          googleSub: profile.sub,
          displayName: profile.name,
          password: hashPassword(crypto.randomBytes(32).toString('base64url')),
          role: ROLES.user,
        },
      });
    }
    if (
      (await prisma.client.twoFactorAuth.findUnique({ where: { userId: user.id } }))?.isEnabled ||
      (await getTwoFactorRequiredReason(user.id))
    )
      return invalid();
    const token = await createSessionToken({
      id: user.id,
      role: user.role,
      password: user.password,
    });
    const redirectUrl = new URL('/sso?url=/websites', base);
    redirectUrl.hash = new URLSearchParams({ token }).toString();
    return Response.redirect(redirectUrl, 302);
  } catch {
    return invalid();
  }
}
