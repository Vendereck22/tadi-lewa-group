import { readBadgeCode } from "@/lib/admin/badges";
import { fairHref, type FairItem } from "@/lib/admin/fairs";

export const entranceHref = (fairId: string, day?: string) =>
  `${fairHref(fairId)}/entree${day ? `?jour=${day}` : ""}`;

/** Code lu par la caméra de l'admin : l'adresse de la page du badge, ou le code seul (badge imprimé avant la mise en ligne) */
export function readScannedCode(text: string) {
  return readBadgeCode(/\/badge\/([^/?#]+)/.exec(text)?.[1] ?? text);
}

export type Arrival = {
  id: string;
  /** « 09:12 », heure de Kinshasa */
  time: string;
  notedBy: string;
};

export type EntranceRow = {
  /** Identifiant de la table donnée */
  id: string;
  number: number;
  name: string;
  company: string | null;
  email: string;
  phone: string | null;
  code: string;
  arrival: Arrival | null;
};

export type Entrance = {
  fair: Pick<FairItem, "id" | "name" | "dates" | "state">;
  /** Jours déjà commencés, le plus récent d'abord ; vide avant l'ouverture */
  days: { day: string; label: string }[];
  /** Jour affiché, AAAA-MM-JJ */
  day: string;
  /** Les arrivées ne se notent que le jour même */
  isToday: boolean;
  rows: EntranceRow[];
};

export type CheckInResult =
  | {
      ok: true;
      /** Déjà noté plus tôt dans la journée */
      already: boolean;
      arrival: Arrival;
      number: number;
      name: string;
      company: string | null;
    }
  | { ok: false; error: string };
