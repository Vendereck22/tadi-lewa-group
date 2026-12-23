import { z } from "zod";
import type { AppointmentStatus } from "@/generated/prisma/enums";

export const fairsPath = "/admin/foires";
export const fairHref = (id: string) => `${fairsPath}/${id}`;
const withExhibitor = (path: string, exhibitorId?: string) =>
  exhibitorId ? `${path}?exposant=${encodeURIComponent(exhibitorId)}` : path;
/** Ouvre directement la fiche de cet exposant, avec le choix de sa foire et de sa table */
export const giveTableHref = (exhibitorId?: string) => withExhibitor(fairsPath, exhibitorId);
/** Nouvelle foire ; une fois créée, retour à la fiche de l'exposant */
export const newFairHref = (exhibitorId?: string) => withExhibitor(`${fairsPath}/nouveau`, exhibitorId);

export const fairLimits = { name: 80, tables: 500 };

/** Un exposant garde sa table tant que son inscription a l'un de ces statuts */
export const tableStatuses: AppointmentStatus[] = ["CONFIRME", "TERMINE"];

/** Nombre de tables saisi ; null s'il n'est pas utilisable */
export function readTableCount(text: string) {
  const count = /^\d{1,4}$/.test(text.trim()) ? Number(text) : 0;
  return count >= 1 && count <= fairLimits.tables ? count : null;
}

export const fairFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Indiquez le nom de la foire")
      .max(fairLimits.name, `${fairLimits.name} caractères maximum`),
    // AAAA-MM-JJ, vide tant que le jour n'est pas choisi
    startsOn: z.iso.date("Choisissez le premier jour"),
    endsOn: z.iso.date("Choisissez le dernier jour"),
    tableCount: z
      .string()
      .refine((text) => readTableCount(text) !== null, `Indiquez un nombre entier, de 1 à ${fairLimits.tables}`),
  })
  .refine(({ startsOn, endsOn }) => !startsOn || !endsOn || startsOn <= endsOn, {
    path: ["endsOn"],
    message: "Le dernier jour doit suivre le premier",
  });

export type FairFormValues = z.infer<typeof fairFormSchema>;

export type FairItem = {
  id: string;
  name: string;
  /** « 12–15 mars 2027 » */
  dates: string;
  /** « À venir », « En cours » ou « Terminée » */
  state: string;
  tableCount: number;
  takenCount: number;
};

export type FairExhibitor = {
  id: string;
  name: string;
  company: string | null;
  email: string;
  /** Absent chez les premiers exposants inscrits */
  phone: string | null;
};

export type GivenTable = {
  id: string;
  number: number;
  exhibitor: FairExhibitor;
  /** Jour du dernier email de confirmation */
  sentAt: string | null;
  /** La table a changé depuis cet email */
  outdated: boolean;
};

export type FairPlan = Omit<FairItem, "takenCount"> & {
  /** Tables données, par numéro */
  tables: GivenTable[];
  /** Exposants confirmés qui n'ont pas encore de table dans cette foire */
  waiting: FairExhibitor[];
};

/** Numéros des tables libres */
export function freeNumbers({ tableCount, tables }: Pick<FairPlan, "tableCount" | "tables">) {
  const taken = new Set(tables.map(({ number }) => number));
  return Array.from({ length: tableCount }, (_, index) => index + 1).filter((number) => !taken.has(number));
}

/** L'exposant a reçu la confirmation de sa table actuelle */
export const isConfirmedByEmail = ({ sentAt, outdated }: GivenTable) => sentAt !== null && !outdated;
