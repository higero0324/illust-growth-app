import { headers } from 'next/headers';
import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { findUserByEmail, verifyPassword } from '@/lib/auth';

export const authOptions = {
  secret: process.env.NEXTAUTH_SECRET ?? 'development-secret',
  session: { strategy: 'jwt' as const },
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;

        if (!email || !password) return null;

        const user = await findUserByEmail(email);
        if (!user) return null;

        const valid = await verifyPassword(password, user.password);
        if (!valid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
        };
      },
    }),
  ],
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };

export async function auth() {
  const headerStore = await headers();
  const cookieHeader = headerStore.get('cookie') ?? '';
  const match = cookieHeader.match(/(?:^|; )illust-user=([^;]+)/);
  const userId = match ? decodeURIComponent(match[1]) : null;

  return userId ? { user: { id: userId } } : null;
}
