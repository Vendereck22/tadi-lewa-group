// Crée un compte administrateur, ou change le mot de passe d'un compte existant.
// Commande : npm run admin:create
// Le mot de passe est tapé sans s'afficher et n'est jamais enregistré en clair (haché en argon2id).
import "dotenv/config";
import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import { hash } from "@node-rs/argon2";
import { PrismaNeon } from "@prisma/adapter-neon";
import { z } from "zod";
import { PrismaClient, type AdminRole } from "../src/generated/prisma/client";

const MIN_PASSWORD = 12;

/** Demande un texte sans l'afficher à l'écran (mot de passe) */
function askHidden(question: string) {
  return new Promise<string>((resolve) => {
    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let value = "";

    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === "\r" || char === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          stdout.write("\n");
          resolve(value);
          return;
        }
        if (char === "\u0003") process.exit(130); // Ctrl+C
        if (char === "\u007f" || char === "\b") value = value.slice(0, -1);
        else value += char;
      }
    };
    stdin.on("data", onData);
  });
}

async function main() {
  if (!stdin.isTTY) throw new Error("Lancez cette commande dans un terminal (le mot de passe est demandé au clavier).");

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL manquant dans .env");
  const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });

  try {
    const rl = createInterface({ input: stdin, output: stdout });
    const email = (await rl.question("Email : ")).trim().toLowerCase();
    if (!z.email().safeParse(email).success) throw new Error("Adresse email invalide.");

    const existing = await prisma.adminUser.findUnique({ where: { email } });
    let name = existing?.name ?? "";
    let role: AdminRole = existing?.role ?? "ADMIN";

    if (existing) {
      const answer = await rl.question(`Le compte ${email} existe déjà. Changer son mot de passe ? (o/N) `);
      if (answer.trim().toLowerCase() !== "o") {
        rl.close();
        console.info("Rien n'a été modifié.");
        return;
      }
    } else {
      name = (await rl.question("Nom affiché : ")).trim();
      if (name.length < 2) throw new Error("Nom trop court.");
      const roleAnswer = (await rl.question("Rôle, ADMIN ou EDITEUR [ADMIN] : ")).trim().toUpperCase();
      if (roleAnswer && roleAnswer !== "ADMIN" && roleAnswer !== "EDITEUR") throw new Error("Rôle inconnu.");
      role = (roleAnswer || "ADMIN") as AdminRole;
    }
    rl.close();

    const password = await askHidden(`Mot de passe (${MIN_PASSWORD} caractères minimum) : `);
    if (password.length < MIN_PASSWORD) throw new Error(`Mot de passe trop court (${MIN_PASSWORD} caractères minimum).`);
    if (password.length > 256) throw new Error("Mot de passe trop long (256 caractères maximum).");
    if ((await askHidden("Confirmez le mot de passe : ")) !== password) {
      throw new Error("Les deux mots de passe ne correspondent pas.");
    }

    const passwordHash = await hash(password);
    await prisma.adminUser.upsert({
      where: { email },
      update: { passwordHash },
      create: { email, name, role, passwordHash },
    });
    console.info(existing ? `Mot de passe de ${email} modifié.` : `Compte ${role} créé pour ${email}.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
