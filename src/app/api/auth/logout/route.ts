import { sessionDigest } from '@/lib/auth';
import { uuid } from '@/lib/crypto';
import prisma from '@/lib/prisma';
import redis from '@/lib/redis';
import { parseRequest } from '@/lib/request';
import { ok } from '@/lib/response';

export async function POST(request: Request) {
  const { auth, error } = await parseRequest(request, null, { allowTwoFactorSetup: true });

  if (error) {
    return error();
  }

  if (redis.enabled && auth?.authKey) {
    await redis.client.del(auth.authKey);
  } else if (auth?.token && auth.authType === 'session') {
    const tokenHash = sessionDigest(auth.token);
    await prisma.client.authToken.upsert({
      where: { tokenHash },
      create: {
        id: uuid(),
        userId: auth.user.id,
        tokenHash,
        type: 'logout',
        expiresAt: new Date(Date.now() + 86400000),
      },
      update: {},
    });
  }

  return ok();
}
