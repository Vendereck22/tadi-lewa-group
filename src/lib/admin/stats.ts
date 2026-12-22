import { z } from "zod";

export type AdminStat = StatFormValues & {
  id: string;
  /** Libellé français : nom de l'élément dans la liste */
  name: string;
};

export const statLimits = { suffix: 4, label: 45 };

/** Nombre saisi, espaces compris (« 2 000 ») ; null s'il n'est pas utilisable */
export function readFigure(text: string) {
  const digits = text.replace(/\s/g, "");
  return /^[1-9]\d{0,5}$/.test(digits) ? Number(digits) : null;
}

/** « 2 000+ » */
export function formatFigure(value: number, suffix: string) {
  return `${new Intl.NumberFormat("fr").format(value)}${suffix}`;
}

const labelSchema = z
  .string()
  .trim()
  .min(2, "Indiquez le libellé (2 caractères minimum)")
  .max(statLimits.label, `${statLimits.label} caractères maximum`);

export const statFormSchema = z.object({
  value: z
    .string()
    .max(20)
    .refine((text) => readFigure(text) !== null, "Indiquez un nombre entier, de 1 à 999 999"),
  suffix: z.string().trim().max(statLimits.suffix, `${statLimits.suffix} caractères maximum`),
  labelFr: labelSchema,
  labelEn: labelSchema,
  published: z.boolean(),
});

export type StatFormValues = z.infer<typeof statFormSchema>;
