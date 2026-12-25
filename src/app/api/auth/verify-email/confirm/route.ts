import type { Prisma } from '@/generated/prisma/client';
import { z } from 'zod';
import crypto from 'node:crypto';
import prisma from '@/lib/prisma';
import { parseRequest } from '@/lib/request';
import { badRequest, json } from '@/lib/response';

export async function POST(request: Request) {
  const schema = z.object({ token: z.string().min(20) });
  const { body, error } = await parseRequest(request, schema, { skipAuth: true });
  if (error) return error();

  const tokenHash = crypto.createHash('sha256').update(body.token).digest('hex');
  const authToken = await prisma.client.authToken.findUnique({ where: { tokenHash } });
  if (
    !authToken ||
    authToken.type !== 'email-verification' ||
    authToken.usedAt ||
    authToken.expiresAt <= new Date() ||
    !authToken.userId
  ) {
    return badRequest({ message: 'Invalid or expired verification token.' });
  }

  const consumed = await prisma.transaction(async (tx: Prisma.TransactionClient) => {
    const claimed = await tx.authToken.updateMany({
      where: { id: authToken.id, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });
    if (!claimed.count || !authToken.email) return false;
    const result = await tx.user.updateMany({
      where: {
        id: authToken.userId!,
        email: authToken.email,
        deletedAt: null,
        emailVerifiedAt: null,
      },
      data: { emailVerifiedAt: new Date() },
    });
    return result.count === 1;
  });
  if (!consumed) return badRequest({ message: 'Invalid or expired token.' });
  return json({ ok: true });
}
