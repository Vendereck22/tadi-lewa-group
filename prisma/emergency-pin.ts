// Affiche un code PIN de secours, quand l'email de connexion n'arrive pas (Resend en panne, limite atteinte…).
// Il s'utilise comme le code reçu par email : sur la page de connexion, après l'email et le mot de passe.
// Commande : npm run admin:pin
import "dotenv/config";
import { randomInt } from "node:crypto";
import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import { hash } from "@node-rs/argon2";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../src/generated/prisma/client";
import { PIN_LENGTH, PIN_MINUTES } from "../src/lib/admin/pin";

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL manquant dans .env");
  const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });
  const rl = createInterface({ input: stdin, output: stdout });

  try {
    const email = (await rl.question("Email du compte : ")).trim().toLowerCase();
    const pin = randomInt(10 ** PIN_LENGTH).toString().padStart(PIN_LENGTH, "0");
    const expiresAt = new Date(Date.now() + PIN_MINUTES * 60_000);
    const { count } = await prisma.adminUser.updateMany({
      where: { email },
      // pinResendAt : la page de connexion n'envoie pas d'email et garde ce code
      data: {
        pinHash: await hash(pin),
        pinExpiresAt: expiresAt,
        pinResendAt: expiresAt,
        pinAttempts: 0,
        pinLockedUntil: null,
      },
    });
    if (count === 0) throw new Error("Aucun compte admin avec cette adresse.");
    console.info(`Code PIN : ${pin}. Il est valable ${PIN_MINUTES} minutes, après l'email et le mot de passe.`);
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
