// Libellés traduits : clé « entrepreneursGallery.sectors.<secteur> »
export const entrepreneurSectors = ["alimentation", "beaute", "mode"] as const;

export type EntrepreneurSector = (typeof entrepreneurSectors)[number];

/** Photo d'une galerie, dans la langue de la page (gérée dans l'admin) */
export type GalleryPhoto = {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Point de la photo gardé visible dans la carte (CSS object-position) */
  position: string;
  /** Titre, marque ou nom de la personne ; vide pour un panéliste sans nom */
  title: string;
  /** Catégorie, texte court, fonction ou lieu, selon la galerie */
  subtitle: string;
  /** Entrepreneurs seulement */
  sector: EntrepreneurSector | null;
};
