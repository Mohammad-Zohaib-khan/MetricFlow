import { z } from 'zod';
import { ROLES } from '@/lib/constants';
import { uuid } from '@/lib/crypto';
import { hashPassword } from '@/lib/password';
import { sendVerification } from '@/lib/verification';
import prisma from '@/lib/prisma';
import { parseRequest } from '@/lib/request';
import { badRequest, json } from '@/lib/response';
import { createUser, getUserByUsername } from '@/queries/prisma';

export async function POST(request: Request) {
  const schema = z.object({
    username: z.string().trim().toLowerCase().min(3).max(255),
    email: z.email().max(255).toLowerCase(),
    password: z.string().min(8).max(255),
  });

  const { body, error } = await parseRequest(request, schema, { skipAuth: true });
  if (error) return error();

  const existing = await getUserByUsername(body.username, { showDeleted: true });
  if (existing || (await prisma.client.user.findUnique({ where: { email: body.email } }))) {
    return badRequest({ message: 'An account with that username or email already exists.' });
  }

  const hashedPassword = hashPassword(body.password);
  const user = await createUser({
    id: uuid(),
    username: body.username,
    password: hashedPassword,
    email: body.email?.toLowerCase(),
    role: ROLES.user,
  });

  const delivery = await sendVerification({ id: user.id, email: body.email }).catch(() => null);
  if (!delivery?.delivered)
    return badRequest({
      message:
        'Account created but verification email could not be delivered. Contact the administrator.',
    });
  return json({ ok: true });
}
