import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Adresse email invalide").max(254, "Adresse email invalide"),
  // Plafond : évite de faire hacher des textes énormes au serveur
  password: z.string().min(1, "Saisissez votre mot de passe").max(256, "Mot de passe trop long"),
});

export type LoginValues = z.infer<typeof loginSchema>;
