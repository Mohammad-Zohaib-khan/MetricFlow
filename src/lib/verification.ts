import crypto from 'node:crypto';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';

export async function sendVerification(user: { id: string; email: string }) {
  const token = crypto.randomBytes(32).toString('base64url');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  await prisma.client.authToken.create({
    data: {
      id: crypto.randomUUID(),
      userId: user.id,
      email: user.email,
      tokenHash,
      type: 'email-verification',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  const baseUrl = process.env.APP_URL || 'http://localhost:3100';
  const recipient = user.email;
  if (recipient) {
    return sendEmail({
      to: recipient,
      subject: 'Verify your MetricFlow email',
      text: `Verify your account: ${baseUrl}/verify-email?token=${token}`,
      html: `<p>Verify your MetricFlow account:</p><p><a href="${baseUrl}/verify-email?token=${token}">Verify email</a></p>`,
    });
  }
}
