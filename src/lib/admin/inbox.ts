import type { AppointmentStatus, InboxStatus } from "@/generated/prisma/enums";

export const messageStatusLabels: Record<InboxStatus, string> = {
  NOUVEAU: "Nouveau",
  LU: "Lu",
  TRAITE: "Traité",
  ARCHIVE: "Archivé",
};

export const appointmentStatusLabels: Record<AppointmentStatus, string> = {
  NOUVEAU: "Nouveau",
  CONFIRME: "Confirmé",
  TERMINE: "Terminé",
  ANNULE: "Annulé",
};

/** Message ou inscription, prêt à afficher */
export type InboxItem = {
  id: string;
  name: string;
  email: string;
  /** Absent chez les premiers exposants inscrits */
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  receivedAt: string;
  /** Lignes propres à chaque type (date souhaitée, langue…) */
  details: { label: string; value: string }[];
  /** Inscriptions des exposants et des partenaires ; null si elle n'est pas précisée */
  company?: string | null;
  /** Exposants seulement */
  exhibitor?: { tables: { number: number; fair: string }[] };
};

export type InboxPage<Item, Status extends string> = {
  items: Item[];
  /** Nombre de résultats, toutes pages confondues */
  total: number;
  page: number;
  pageCount: number;
  counts: Partial<Record<Status, number>>;
};

export type InboxFilters<Status extends string> = {
  status?: Status;
  query: string;
  page: number;
  /** Filtres propres à une liste, tels qu'ils apparaissent dans l'adresse */
  extra?: Record<string, string>;
};

export type SearchParams = Record<string, string | string[] | undefined>;

/** Filtres lus dans l'adresse : ?statut=nouveau&q=…&page=2 (toute valeur inconnue est ignorée) */
export function readInboxFilters<Status extends string>(
  params: SearchParams,
  labels: Record<Status, string>,
): InboxFilters<Status> {
  const first = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value) ?? "";
  };
  const status = first("statut").toUpperCase();
  const page = Number(first("page"));
  return {
    status: Object.hasOwn(labels, status) ? (status as Status) : undefined,
    query: first("q").trim().slice(0, 100),
    page: Number.isInteger(page) && page > 0 && page < 100_000 ? page : 1,
  };
}

/** Adresse d'une liste filtrée ; les valeurs par défaut n'apparaissent pas */
export function inboxHref(
  path: string,
  filters: { status?: string; query?: string; page?: number; extra?: Record<string, string> },
) {
  const params = new URLSearchParams();
  if (filters.status) params.set("statut", filters.status.toLowerCase());
  if (filters.query) params.set("q", filters.query);
  for (const [name, value] of Object.entries(filters.extra ?? {})) params.set(name, value);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}
