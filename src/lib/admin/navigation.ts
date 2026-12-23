import {
  BriefcaseBusiness,
  CalendarDays,
  ClipboardList,
  Handshake,
  Images,
  LayoutDashboard,
  Mail,
  Newspaper,
  Settings,
  Store,
  TrendingUp,
  UserRound,
  Users,
  FolderOpen,
  type LucideIcon,
} from "lucide-react";

// Menu latéral de l'admin : une entrée = une page sous /admin.
// Ajouter un module ici suffit pour qu'il apparaisse dans le menu et sur le tableau de bord.
export type AdminNavItem = {
  href: string;
  label: string;
  /** Phrase courte affichée sous le titre de la page et sur le tableau de bord */
  description: string;
  icon: LucideIcon;
};

export type AdminNavGroup = {
  label?: string;
  items: AdminNavItem[];
};

export const dashboardItem: AdminNavItem = {
  href: "/admin",
  label: "Tableau de bord",
  description: "Vue d'ensemble de l'activité du site.",
  icon: LayoutDashboard,
};

export const adminNav: AdminNavGroup[] = [
  { items: [dashboardItem] },
  {
    label: "Boîte de réception",
    items: [
      { href: "/admin/messages", label: "Messages", description: "Messages envoyés depuis les formulaires de contact.", icon: Mail },
      { href: "/admin/newsletter", label: "Newsletter", description: "Abonnés et messages à leur envoyer.", icon: Users },
    ],
  },
  {
    // Une entrée par rubrique du formulaire de contact (voir registrations.ts), puis les foires
    label: "Inscriptions",
    items: [
      { href: "/admin/inscriptions/exposants", label: "Exposants", description: "Personnes inscrites comme exposants depuis la page Contact.", icon: Store },
      { href: "/admin/inscriptions/partenaires", label: "Partenaires inscrits", description: "Personnes inscrites comme partenaires depuis la page Contact.", icon: BriefcaseBusiness },
      { href: "/admin/inscriptions/autres", label: "Autres inscrits", description: "Personnes qui ont choisi « Autre » sur la page Contact.", icon: ClipboardList },
      { href: "/admin/foires", label: "Foires et tables", description: "Tables et confirmation des exposants, dates des foires.", icon: CalendarDays },
    ],
  },
  {
    label: "Contenus",
    items: [
      { href: "/admin/actualites", label: "Actualités", description: "Publier et modifier les actualités du site.", icon: Newspaper },
      { href: "/admin/partenaires", label: "Partenaires", description: "Logos des partenaires affichés sur l'accueil.", icon: Handshake },
      { href: "/admin/galeries", label: "Galeries", description: "Réalisations, panélistes, entrepreneurs et voyages.", icon: Images },
      { href: "/admin/equipe", label: "Équipe", description: "Membres de l'équipe et mot du fondateur.", icon: UserRound },
      { href: "/admin/chiffres", label: "Chiffres clés", description: "Chiffres affichés sur la page d'accueil.", icon: TrendingUp },
      { href: "/admin/medias", label: "Médiathèque", description: "Toutes les photos et images du site.", icon: FolderOpen },
    ],
  },
  {
    label: "Configuration",
    items: [
      { href: "/admin/parametres", label: "Paramètres", description: "Coordonnées, réseaux sociaux et photos des pages.", icon: Settings },
    ],
  },
];

const allItems = adminNav.flatMap((group) => group.items);

export function isActiveAdminPath(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Entrée du menu correspondant à la page courante (pour le titre de la barre du haut) */
export function findAdminNavItem(pathname: string) {
  return allItems.find((item) => item.href !== "/admin" && isActiveAdminPath(pathname, item.href)) ??
    (pathname === "/admin" ? dashboardItem : undefined);
}

export function getAdminNavItem(href: string) {
  const item = allItems.find((entry) => entry.href === href);
  if (!item) throw new Error(`Entrée de menu admin inconnue : ${href}`);
  return item;
}

/** Rubrique d'une entrée (« Contenus »…), affichée au-dessus du titre des pages */
export function getAdminNavGroupLabel(href: string) {
  return adminNav.find((group) => group.items.some((item) => item.href === href))?.label ?? "Vue d'ensemble";
}
