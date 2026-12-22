import { z } from "zod";
import type { Gallery } from "@/generated/prisma/enums";
import { positionSchema } from "@/lib/admin/media";
import { entrepreneurSectors, type EntrepreneurSector } from "@/lib/data/galleries";

type TextRules = {
  label: string;
  max: number;
  required: boolean;
  placeholder: { fr: string; en: string };
  description?: string;
};

type GalleryInfo = {
  /** Dans l'adresse : /admin/galeries?galerie=… */
  slug: string;
  label: string;
  /** Endroit du site où elle est affichée */
  place: string;
  /** Absent : la galerie affiche un nom de personne à la place */
  title?: TextRules;
  subtitle: TextRules;
  /** Photo recadrée en hauteur : le point à garder visible se choisit */
  cropped: boolean;
};

export const galleries: Record<Gallery, GalleryInfo> = {
  REALISATIONS: {
    slug: "realisations",
    label: "Réalisations",
    place: "Page d'accueil, « Nos réalisations »",
    title: {
      label: "Titre",
      max: 60,
      required: true,
      placeholder: { fr: "Ex. Des entrepreneurs récompensés", en: "E.g. Entrepreneurs rewarded" },
    },
    subtitle: {
      label: "Catégorie",
      max: 30,
      required: true,
      placeholder: { fr: "Ex. Remise de prix", en: "E.g. Awards" },
      description: "Étiquette en haut de la photo.",
    },
    cropped: true,
  },
  ENTREPRENEURS: {
    slug: "entrepreneurs",
    label: "Entrepreneurs",
    place: "Page d'accueil, « Nos entrepreneurs et leurs produits »",
    title: {
      label: "Produit",
      max: 60,
      required: true,
      placeholder: { fr: "Ex. Liqueur artisanale", en: "E.g. Craft liqueur" },
    },
    subtitle: {
      label: "Texte court",
      max: 90,
      required: true,
      placeholder: { fr: "Ex. Une boisson traditionnelle mise en bouteille.", en: "E.g. A traditional drink, now bottled." },
      description: "Affiché au survol de la photo.",
    },
    cropped: true,
  },
  PANELISTES: {
    slug: "panelistes",
    label: "Panélistes",
    place: "Page À propos, « Nos panélistes et intervenants »",
    subtitle: {
      label: "Fonction ou entreprise",
      max: 80,
      required: false,
      placeholder: { fr: "Ex. Directrice, BGFI Bank", en: "E.g. Director, BGFI Bank" },
      description: "Facultative. Vide : le nom de la foire est affiché.",
    },
    cropped: true,
  },
  VOYAGES: {
    slug: "voyages",
    label: "Voyages",
    place: "Page Voyages, « Nos voyages en images »",
    title: {
      label: "Titre",
      max: 60,
      required: true,
      placeholder: { fr: "Ex. Au bord du lac Kivu", en: "E.g. On the shore of Lake Kivu" },
    },
    subtitle: {
      label: "Lieu",
      max: 40,
      required: true,
      placeholder: { fr: "Ex. Est de la RDC", en: "E.g. Eastern DRC" },
    },
    cropped: false,
  },
};

export const galleryNames = Object.keys(galleries) as Gallery[];

/** Galerie demandée dans l'adresse ; la première par défaut */
export function readGallery(slug: string | string[] | undefined) {
  return galleryNames.find((name) => galleries[name].slug === slug) ?? galleryNames[0];
}

export const galleryHref = (gallery: Gallery, page = "") => `/admin/galeries${page}?galerie=${galleries[gallery].slug}`;

export const sectorLabels: Record<EntrepreneurSector, string> = {
  alimentation: "Boissons et alimentation",
  beaute: "Beauté et bien-être",
  mode: "Mode et accessoires",
};

export const personalLimits = { personName: 80, brand: 40 };

const optional = (max: number) => z.string().trim().max(max, `${max} caractères maximum`);

export const galleryFormSchema = z
  .object({
    gallery: z.enum(galleryNames),
    photo: z.string().min(1, "Choisissez une photo").max(500),
    position: positionSchema,
    titleFr: z.string().trim(),
    titleEn: z.string().trim(),
    subtitleFr: z.string().trim(),
    subtitleEn: z.string().trim(),
    /** Entrepreneurs seulement */
    sector: z.enum(entrepreneurSectors),
    brand: optional(personalLimits.brand),
    /** Panélistes seulement */
    personName: optional(personalLimits.personName),
    published: z.boolean(),
  })
  .superRefine((values, context) => {
    const { title, subtitle } = galleries[values.gallery];
    for (const [name, rules] of [["title", title], ["subtitle", subtitle]] as const) {
      if (!rules) continue;
      const texts = { Fr: values[`${name}Fr`], En: values[`${name}En`] };
      for (const suffix of ["Fr", "En"] as const) {
        const text = texts[suffix];
        // Un texte rempli dans une seule langue laisserait un vide sur l'autre version du site
        const needed = rules.required || texts.Fr !== "" || texts.En !== "";
        const message =
          needed && text.length < 2
            ? rules.required
              ? "À remplir (2 caractères minimum)"
              : "À remplir aussi dans cette langue"
            : text.length > rules.max && `${rules.max} caractères maximum`;
        if (message) context.addIssue({ code: "custom", path: [`${name}${suffix}`], message });
      }
    }
  });

export type GalleryFormValues = z.infer<typeof galleryFormSchema>;

export type AdminGalleryPhoto = GalleryFormValues & {
  id: string;
  /** Titre, marque ou nom affiché sur le site */
  name: string;
  /** Description de la photo, dans la médiathèque */
  alt: string;
};
