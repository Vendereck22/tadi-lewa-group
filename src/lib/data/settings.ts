type Localized<T> = { fr: T; en: T };

export type ContactSettings = {
  email: string;
  /** Le premier est affiché en haut de chaque page */
  phones: string[];
  /** Vide : le bouton WhatsApp n'est pas affiché */
  whatsapp: string;
  /** Une ligne par élément */
  address: Localized<string[]>;
  /** Version courte pour la barre du haut */
  shortAddress: Localized<string>;
  hours: Localized<string[]>;
  shortHours: Localized<string>;
  /** Adresse ou coordonnées GPS cherchées par Google Maps */
  map: string;
};

/** Coordonnées dans une langue du site */
export type Contact = Pick<ContactSettings, "email" | "phones" | "whatsapp" | "map"> & {
  address: string[];
  shortAddress: string;
  hours: string[];
  shortHours: string;
};

export const socialNetworks = ["facebook", "linkedin", "youtube"] as const;
export type SocialNetwork = (typeof socialNetworks)[number];
/** Un réseau sans lien n'est affiché nulle part */
export type SocialLinks = Record<SocialNetwork, string | null>;

// Valeurs de départ. Ensuite, elles se changent dans l'admin.
export const defaultContact: ContactSettings = {
  email: "contact@tadilewagroup.com",
  phones: ["+243 89 026 7003", "+243 968 602 293"],
  // À confirmer : le numéro principal est-il joignable sur WhatsApp ?
  whatsapp: "+243 89 026 7003",
  address: {
    fr: ["43 Bis, Avenue Colonel Mpia", "Joli-Parc, C/Ngaliema", "Kinshasa, RDC"],
    en: ["43 Bis, Avenue Colonel Mpia", "Joli-Parc, Ngaliema", "Kinshasa, DRC"],
  },
  shortAddress: {
    fr: "43 Bis, Av. Colonel Mpia, Joli-Parc, Ngaliema – Kinshasa",
    en: "43 Bis, Av. Colonel Mpia, Joli-Parc, Ngaliema – Kinshasa",
  },
  hours: {
    fr: ["Lundi – samedi : 07h00 – 18h00", "Dimanche : fermé"],
    en: ["Monday – Saturday: 7:00 am – 6:00 pm", "Sunday: closed"],
  },
  shortHours: { fr: "Lun – Sam : 07h00 – 18h00", en: "Mon – Sat: 7:00 am – 6:00 pm" },
  map: "43 Bis, Avenue Colonel Mpia, Joli-Parc, Ngaliema, Kinshasa, RDC",
};

// À remplacer par les adresses des pages officielles.
export const defaultSocialLinks: SocialLinks = {
  facebook: "https://www.facebook.com/",
  linkedin: "https://www.linkedin.com/",
  youtube: "https://www.youtube.com/",
};
