import { z } from "zod";
import { teamPoles, type TeamPole } from "@/lib/data/team";

export type AdminMember = MemberFormValues & { id: string };

export const teamPoleLabels: Record<TeamPole, string> = {
  direction: "Direction",
  programmes: "Programmes",
  evenements: "Événements",
  communication: "Communication",
};

export const memberLimits = { name: 80, role: 100, bio: 600, message: 700 };

const roleSchema = z
  .string()
  .trim()
  .min(2, "Indiquez la fonction (2 caractères minimum)")
  .max(memberLimits.role, `${memberLimits.role} caractères maximum`);
const bioSchema = z.string().trim().max(memberLimits.bio, `${memberLimits.bio} caractères maximum`);
const messageSchema = z.string().trim().max(memberLimits.message, `${memberLimits.message} caractères maximum`);

export const memberFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Indiquez le nom (2 caractères minimum)")
      .max(memberLimits.name, `${memberLimits.name} caractères maximum`),
    roleFr: roleSchema,
    roleEn: roleSchema,
    bioFr: bioSchema,
    bioEn: bioSchema,
    pole: z.enum(teamPoles, "Choisissez un pôle"),
    /** Adresse de la photo (médiathèque) ; vide : silhouette */
    photo: z.string().max(500),
    linkedin: z.literal("").or(
      z.url({
        protocol: /^https$/,
        hostname: /^(?:[\w-]+\.)*linkedin\.com$/,
        error: "Lien LinkedIn invalide (ex. https://www.linkedin.com/in/…)",
      }),
    ),
    email: z.literal("").or(z.email("Adresse email invalide")),
    published: z.boolean(),
    isFounder: z.boolean(),
    messageFr: messageSchema,
    messageEn: messageSchema,
  })
  .superRefine((values, context) => {
    // Un texte rempli dans une seule langue laisserait un vide sur l'autre version du site
    for (const field of ["bio", "message"] as const) {
      if (field === "message" && !values.isFounder) continue;
      const [fr, en] = [values[`${field}Fr`], values[`${field}En`]];
      if (Boolean(fr) === Boolean(en)) continue;
      context.addIssue({
        code: "custom",
        path: [fr ? `${field}En` : `${field}Fr`],
        message: "À remplir aussi dans cette langue",
      });
    }
  });

export type MemberFormValues = z.infer<typeof memberFormSchema>;

/** Textes de départ encore entre crochets (« [Nom et prénom] ») */
export function isIncomplete(member: AdminMember) {
  const texts = [member.name, member.roleFr, member.roleEn, member.bioFr, member.bioEn];
  if (member.isFounder) texts.push(member.messageFr, member.messageEn);
  return texts.some((text) => text.startsWith("["));
}
