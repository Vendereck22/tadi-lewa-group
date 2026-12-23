import { z } from "zod";
import { PIN_LENGTH } from "@/lib/admin/pin";

export const loginSchema = z.object({
  email: z.email("Adresse email invalide").max(254, "Adresse email invalide"),
  // Plafond : évite de faire hacher des textes énormes au serveur
  password: z.string().min(1, "Saisissez votre mot de passe").max(256, "Mot de passe trop long"),
});

export type LoginValues = z.infer<typeof loginSchema>;

/** Ce que reçoit la connexion : sans code PIN, aucune session ne s'ouvre */
export const pinLoginSchema = loginSchema.extend({
  pin: z.string().regex(new RegExp(`^\\d{${PIN_LENGTH}}$`)),
});

export type PinLoginValues = z.infer<typeof pinLoginSchema>;
