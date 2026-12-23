import { z } from "zod";
import { positionSchema } from "@/lib/admin/media";
import { settingsPath } from "@/lib/admin/settings";
import { heroPhotoKeys, pagePhotoKeys, type PagePhotoKey } from "@/lib/data/page-photos";

type PagePhotoInfo = {
  label: string;
  /** Largeur ÷ hauteur de l'emplacement sur le site */
  ratio: number;
  /** Précision sur le recadrage */
  note?: string;
};

const HEADER = 16 / 10;
const LARGE = 4 / 3;
const HERO = {
  ratio: 0.52,
  note: "Sur téléphone, seule la partie claire est visible. Sur ordinateur, la photo occupe toute la largeur.",
};

export const pagePhotoInfo: Record<PagePhotoKey, PagePhotoInfo> = {
  hero: { label: "Carrousel du haut, photo 1", ...HERO },
  hero2: { label: "Carrousel du haut, photo 2", ...HERO },
  hero3: { label: "Carrousel du haut, photo 3", ...HERO },
  hero4: { label: "Carrousel du haut, photo 4", ...HERO },
  hero5: { label: "Carrousel du haut, photo 5", ...HERO },
  hero6: { label: "Carrousel du haut, photo 6", ...HERO },
  hero7: { label: "Carrousel du haut, photo 7", ...HERO },
  vision: { label: "Notre vision", ratio: LARGE },
  teamEvent: { label: "Notre équipe, photo large", ratio: 725 / 321 },
  teamStand: { label: "Notre équipe, photo de gauche", ratio: 353 / 194 },
  teamWelcome: { label: "Notre équipe, photo de droite", ratio: 353 / 194 },

  aboutHeader: { label: "En-tête", ratio: HEADER },
  aboutMain: { label: "Qui sommes-nous, grande photo", ratio: 0.87 },
  aboutSecondary: { label: "Qui sommes-nous, petite photo", ratio: 1.46 },
  actionConference: { label: "L'équipe en action : foire", ratio: HEADER },
  actionTraining: { label: "L'équipe en action : préparation", ratio: HEADER },
  actionSpeakers: { label: "L'équipe en action : intervenants", ratio: HEADER },
  actionFair: { label: "L'équipe en action : MADE IN CONGO", ratio: HEADER },
  actionTeam: { label: "L'équipe en action : présentation", ratio: HEADER },

  servicesHeader: { label: "En-tête", ratio: HEADER },
  serviceEntrepreneurs: { label: "Accompagnement des entrepreneurs", ratio: LARGE },
  serviceEntreprises: { label: "Solutions pour les entreprises", ratio: LARGE },
  servicePartenariats: { label: "Partenariats et opportunités", ratio: LARGE },

  travelHeader: { label: "En-tête", ratio: HEADER },
  travelTourisme: { label: "Tourisme", ratio: LARGE },
  travelAffaires: { label: "Affaires et entrepreneuriat", ratio: LARGE },
  travelEtudes: { label: "Études", ratio: LARGE },

  contactHeader: { label: "En-tête", ratio: HEADER },
};

export const pagePhotoGroups: { page: string; keys: PagePhotoKey[] }[] = [
  { page: "Accueil", keys: [...heroPhotoKeys, "vision", "teamEvent", "teamStand", "teamWelcome"] },
  {
    page: "À propos",
    keys: [
      "aboutHeader",
      "aboutMain",
      "aboutSecondary",
      "actionConference",
      "actionTraining",
      "actionSpeakers",
      "actionFair",
      "actionTeam",
    ],
  },
  { page: "Services", keys: ["servicesHeader", "serviceEntrepreneurs", "serviceEntreprises", "servicePartenariats"] },
  { page: "Voyages", keys: ["travelHeader", "travelTourisme", "travelAffaires", "travelEtudes"] },
  { page: "Contact", keys: ["contactHeader"] },
];

export const readPagePhotoKey = (value: string) => pagePhotoKeys.find((key) => key === value);

export const pageOf = (key: string) => pagePhotoGroups.find((group) => group.keys.some((entry) => entry === key))?.page;

export const pagePhotoHref = (key: PagePhotoKey) => `${settingsPath}/photos/${key}`;

export const pagePhotoKeySchema = z.enum(pagePhotoKeys);

export const pagePhotoFormSchema = z.object({
  photo: z.string().min(1, "Choisissez une photo").max(500),
  position: positionSchema,
});

export type PagePhotoFormValues = z.infer<typeof pagePhotoFormSchema>;
