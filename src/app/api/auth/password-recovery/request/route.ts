import { z } from 'zod';
import crypto from 'node:crypto';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';
import { parseRequest } from '@/lib/request';
import { json } from '@/lib/response';

export async function POST(request: Request) {
  const schema = z.object({ username: z.string().min(3).max(255) });
  const { body, error } = await parseRequest(request, schema, { skipAuth: true });
  if (error) return error();

  const key = body.username.toLowerCase();
  const user = await prisma.client.user.findFirst({
    where: {
      deletedAt: null,
      emailVerifiedAt: { not: null },
      OR: [{ username: key }, { email: key }],
    },
  });
  if (user?.email) {
    const token = crypto.randomBytes(32).toString('base64url');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    await prisma.client.authToken.create({
      data: {
        id: crypto.randomUUID(),
        userId: user.id,
        email: user.email,
        tokenHash,
        type: 'password-reset',
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    const baseUrl = process.env.APP_URL || 'http://localhost:3100';
    const recipient = user.email;
    if (recipient) {
      await sendEmail({
        to: recipient,
        subject: 'Reset your MetricFlow password',
        text: `Reset your password: ${baseUrl}/reset-password?token=${token}`,
        html: `<p>Reset your MetricFlow password:</p><p><a href="${baseUrl}/reset-password?token=${token}">Reset password</a></p>`,
      });
    }
  }

  return json({ ok: true });
}
