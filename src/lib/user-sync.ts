import { prisma } from '@/lib/prisma';

export async function ensureUserRecord(input: { id: string; email: string; name?: string | null }) {
  return prisma.user.upsert({
    where: { id: input.id },
    update: {
      email: input.email,
      name: input.name ?? null,
    },
    create: {
      id: input.id,
      email: input.email,
      name: input.name ?? null,
      password: '',
    },
  });
}
