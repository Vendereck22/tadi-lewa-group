import "server-only";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/auth.config";
import { verifyDummyPassword, verifyPassword } from "@/lib/admin/password";
import { prisma } from "@/lib/db";
import { ipFromHeaders, rateLimit, resetRateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/schemas/admin";

// Pas d'inscription publique : les comptes se créent avec `npm run admin:create`.

class TooManyAttempts extends CredentialsSignin {
  code = "too_many_attempts";
}

const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const email = parsed.data.email.toLowerCase();
        const ip = ipFromHeaders(request.headers);

        const byAccount = rateLimit(`login:account:${email}`, 5, LOGIN_WINDOW_MS);
        const byIp = rateLimit(`login:ip:${ip}`, 20, LOGIN_WINDOW_MS);
        if (!byAccount.ok || !byIp.ok) throw new TooManyAttempts();

        const user = await prisma.adminUser.findUnique({ where: { email } });
        const valid = user
          ? await verifyPassword(user.passwordHash, parsed.data.password)
          : await verifyDummyPassword(parsed.data.password);
        if (!user || !valid) return null;

        resetRateLimit(`login:account:${email}`);
        await prisma.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
});
