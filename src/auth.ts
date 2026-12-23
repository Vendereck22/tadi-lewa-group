import "server-only";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/auth.config";
import { checkPassword, checkPin } from "@/lib/admin/login";
import { pinLoginSchema } from "@/lib/schemas/admin";

// Pas d'inscription publique : les comptes se créent avec `npm run admin:create`.

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {}, pin: {} },
      async authorize(credentials, request) {
        const parsed = pinLoginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const { pin, ...values } = parsed.data;
        const user = await checkPassword(values, request.headers);
        await checkPin(user, pin);

        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
});
