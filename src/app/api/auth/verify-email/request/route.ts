import { z } from 'zod';
import prisma from '@/lib/prisma';
import { sendVerification } from '@/lib/verification';
import { parseRequest } from '@/lib/request';
import { json } from '@/lib/response';

export async function POST(request: Request) {
  const schema = z.object({ username: z.string().min(3).max(255) });
  const { body, error } = await parseRequest(request, schema, { skipAuth: true });
  if (error) return error();

  const key = body.username.toLowerCase();
  const user = await prisma.client.user.findFirst({ where: { deletedAt: null, username: key } });
  if (!user?.email || user.emailVerifiedAt) return json({ ok: true });

  await sendVerification({ id: user.id, email: user.email });
  return json({ ok: true });
}
