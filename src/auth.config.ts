import type { NextAuthConfig } from "next-auth";

// Chargé aussi par le proxy : aucune dépendance à la base de données ici.
export const authConfig = {
  pages: { signIn: "/admin/login" },
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      // `user` n'est présent qu'au moment de la connexion
      if (user?.id && user.role) {
        token.id = user.id;
        token.role = user.role;
        token.pin = true;
      }
      // Session ouverte avant l'arrivée du code PIN : refusée, il faut se reconnecter
      return token.pin ? token : null;
    },
    session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      return session;
    },
  },
} satisfies NextAuthConfig;
