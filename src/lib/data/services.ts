import { Briefcase, Handshake, Rocket, Users, type LucideIcon } from "lucide-react";
import type { PagePhotoKey } from "@/lib/data/page-photos";

// Textes traduits : clé « services.<id> » (titre, résumé, description, points, bouton)
export type Service = {
  id: "entrepreneurs" | "entreprises" | "partenariats";
  /** Icône de la carte de l'accueil */
  icon: LucideIcon;
  /** Icône de la page Services, si différente */
  pageIcon: LucideIcon;
  image: PagePhotoKey;
};

// L'id sert d'ancre sur la page Services (/services#entrepreneurs…)
export const services: Service[] = [
  {
    id: "entrepreneurs",
    icon: Rocket,
    pageIcon: Rocket,
    image: "serviceEntrepreneurs",
  },
  {
    id: "entreprises",
    icon: Users,
    pageIcon: Briefcase,
    image: "serviceEntreprises",
  },
  {
    id: "partenariats",
    icon: Handshake,
    pageIcon: Handshake,
    image: "servicePartenariats",
  },
];
