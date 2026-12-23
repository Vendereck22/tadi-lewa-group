import "server-only";
import { hash, verify } from "@node-rs/argon2";

// argon2id, réglages par défaut de la bibliothèque (conformes OWASP) ;
// prisma/create-admin.ts utilise les mêmes.

/** Mot de passe ou code PIN, jamais enregistré en clair */
export const hashPassword = (password: string) => hash(password);

export function verifyPassword(passwordHash: string, password: string) {
  return verify(passwordHash, password).catch(() => false);
}

// Haché « factice » : quand l'email n'existe pas, on fait quand même une vérification,
// pour que la réponse prenne le même temps (sinon on pourrait deviner les emails des comptes).
let dummyHash: Promise<string> | undefined;

export async function verifyDummyPassword(password: string) {
  dummyHash ??= hash("compte-inexistant-tadi-lewa");
  await verifyPassword(await dummyHash, password);
  return false;
}
