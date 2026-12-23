import type { DefaultSession } from "next-auth";
import type { AdminRole } from "@/generated/prisma/enums";

declare module "next-auth" {
  interface User {
    role?: AdminRole;
  }

  interface Session {
    user: { id: string; role: AdminRole } & DefaultSession["user"];
  }
}

// Le type JWT vient de @auth/core (next-auth/jwt ne fait que le réexporter)
declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: AdminRole;
    /** Code PIN vérifié à la connexion */
    pin?: true;
  }
}
