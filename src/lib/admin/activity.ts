import type { ContactProfile } from "@/lib/schemas/contact";

export type ActivityKind = "message" | ContactProfile | "newsletter" | "actualite";

/** Événement affiché dans l'activité récente et les notifications */
export type ActivityItem = {
  id: string;
  kind: ActivityKind;
  title: string;
  text: string;
  /** Date et heure ISO */
  at: string;
  href: string;
};

/** Demandes reçues dans le mois (AAAA-MM) */
export type MonthlyRequests = { month: string; messages: number; appointments: number };

/** Nouvelles demandes : le nombre total, et les plus récentes */
export type Notifications = { total: number; items: ActivityItem[] };

/** « 1 demande », « 3 demandes » (en français, 0 et 1 sont au singulier) */
export function plural(count: number, word: string) {
  return `${count.toLocaleString("fr-FR")} ${word}${count > 1 ? "s" : ""}`;
}

const dayFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "Africa/Kinshasa" });

/** « il y a 2 h », « hier »… puis la date au-delà d'un mois */
export function formatRelative(iso: string, now = new Date()) {
  const date = new Date(iso);
  const minutes = Math.round((now.getTime() - date.getTime()) / 60000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.round(hours / 24);
  if (days === 1) return "hier";
  return days <= 30 ? `il y a ${days} jours` : `le ${dayFormat.format(date)}`;
}
