import {
  Calendar,
  Folder,
  GraduationCap,
  Newspaper,
  Plane,
  Rocket,
  Users,
  type LucideIcon,
} from "lucide-react";

// Libellés traduits dans messages/*.json (clé « nav.<key> »)
export const navLinks = [
  { href: "/", key: "home" },
  { href: "/a-propos", key: "about" },
  { href: "/services", key: "services" },
  { href: "/actualites", key: "news" },
  { href: "/contact", key: "contact" },
] as const;

// Les boutons « Prendre rendez-vous » et « S'inscrire » mènent directement au formulaire de la page Contact
export const appointmentId = "rendez-vous";
export const appointmentHref = `/contact#${appointmentId}`;

// Tuiles « Explorer » de l'accueil et menu de la navbar (libellés : « explore.items.<key> »).
// Les ?categorie= sont lus par les filtres de la page Actualités.
export const exploreLinks: { href: string; key: string; icon: LucideIcon }[] = [
  { href: "/actualites", key: "news", icon: Newspaper },
  { href: "/actualites?categorie=evenement", key: "events", icon: Calendar },
  { href: "/services#formation", key: "training", icon: GraduationCap },
  { href: "/actualites?categorie=projet-a-venir", key: "upcoming", icon: Rocket },
  { href: "/actualites?categorie=archives", key: "archives", icon: Folder },
  { href: "/services#partenariats", key: "partnerships", icon: Users },
  { href: "/voyages", key: "travel", icon: Plane },
];

/** Carte de la page Contact et liens Google Maps vers un lieu (adresse ou coordonnées GPS) */
export function mapLinks(place: string) {
  const query = encodeURIComponent(place.trim());
  return {
    embed: `https://maps.google.com/maps?q=${query}&z=15&output=embed`,
    directions: `https://www.google.com/maps/dir/?api=1&destination=${query}`,
    search: `https://www.google.com/maps/search/?api=1&query=${query}`,
  };
}

export function whatsappHref(phone: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}`;
}

export function telHref(phone: string) {
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}

export function isActivePath(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
