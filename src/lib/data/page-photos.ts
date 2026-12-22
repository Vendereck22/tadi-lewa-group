export type PagePhoto = {
  src: string;
  alt: string;
  /** Point gardé visible quand la photo est recadrée (CSS object-position) */
  position: string;
};

export const CENTERED = "50% 50%";

/** Emplacements de photo du site et photo de départ. Ensuite, elles se changent dans l'admin. */
export const defaultPagePhotos = {
  // Accueil
  hero: "/Images/hero-section/hero-section-02.jpeg",
  vision: "/Images/hero-section/hero-section-05.jpeg",
  teamEvent: "/Images/evenements/networking/networking-11.jpeg",
  teamStand: "/Images/entrepreneuriat/stands-exposants/stands-exposants-41.jpeg",
  teamWelcome: "/Images/evenements/networking/networking-16.jpeg",

  // À propos
  aboutHeader: "/Images/entrepreneuriat/stands-exposants/stands-exposants-19.jpeg",
  aboutMain: "/Images/formations-ateliers/formations-ateliers-06.jpeg",
  aboutSecondary: "/Images/formations-ateliers/formations-ateliers-02.jpeg",
  actionConference: "/Images/hero-section/hero-section-06.jpeg",
  actionTraining: "/Images/formations-ateliers/formations-ateliers-01.jpeg",
  actionSpeakers: "/Images/evenements/conferences-panels/conferences-panels-30.jpeg",
  actionFair: "/Images/entrepreneuriat/stands-exposants/stands-exposants-32.jpeg",
  actionTeam: "/Images/evenements/remise-de-prix/remise-de-prix-01.jpeg",

  // Services
  servicesHeader: "/Images/formations-ateliers/formations-ateliers-05.jpeg",
  serviceEntrepreneurs: "/Images/entrepreneuriat/produits-locaux/produits-locaux-02.jpeg",
  serviceEntreprises: "/Images/formations-ateliers/formations-ateliers-04.jpeg",
  servicePartenariats: "/Images/partenariats/partenariats-01.jpeg",

  // Voyages
  travelHeader: "/Images/equipe-portraits/equipe-portraits-02.jpeg",
  travelTourisme: "/Images/kinshasa-divers/kinshasa-divers-01.jpeg",
  travelAffaires: "/Images/partenariats/partenariats-01.jpeg",
  travelEtudes: "/Images/formations-ateliers/formations-ateliers-03.jpeg",

  // Contact
  contactHeader: "/Images/merchandising/merchandising-09.jpeg",
};

export type PagePhotoKey = keyof typeof defaultPagePhotos;

export const pagePhotoKeys = Object.keys(defaultPagePhotos) as PagePhotoKey[];

/** Cadrage de départ, s'il n'est pas centré */
const defaultPositions: Partial<Record<PagePhotoKey, string>> = { hero: "70% 50%" };

export const defaultPosition = (key: PagePhotoKey) => defaultPositions[key] ?? CENTERED;
