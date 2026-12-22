type InitialPartner = {
  name: string;
  logo: string;
  /** Version pour le mode sombre, si elle est différente */
  logoDark?: string;
  width: number;
  height: number;
  /** Logo réduit à un symbole : le nom est écrit à côté, dans cette couleur */
  nameColor?: string;
};

/** Fichier d'origine, avec son fond */
const original = (slug: string) => `/Images/Partenaires/web/${slug}.webp`;
/** Logo sans fond */
const transparent = (slug: string) => `/Images/Partenaires/transparent/${slug}.webp`;
/** Logo sans fond, avec sa version éclaircie pour le mode sombre */
const withoutBackground = (slug: string) => ({
  logo: transparent(slug),
  logoDark: `/Images/Partenaires/transparent/${slug}-sombre.webp`,
});

// Partenaires de départ, pour une base vide. Ensuite, ils se gèrent dans l'admin.
export const initialPartners: InitialPartner[] = [
  { name: "Univers du Crochet", ...withoutBackground("univers-du-crochet"), width: 480, height: 174 },
  { name: "iRepair NextGen Tech", ...withoutBackground("irepair"), width: 480, height: 227 },
  { name: "BGFI Bank", ...withoutBackground("bgfi-bank"), width: 334, height: 240 },
  { name: "Vodacom", ...withoutBackground("vodacom"), width: 381, height: 133 },
  { name: "Centre Hospitalier Initiative Plus", ...withoutBackground("chip"), width: 480, height: 171 },
  { name: "Centre Hospitalier Universitaire du Cinquantenaire", ...withoutBackground("chu-cinquantenaire"), width: 248, height: 240 },
  { name: "Secours Money", ...withoutBackground("secours-money"), width: 403, height: 240 },
  { name: "MCE Centre de carrière", logo: original("mce"), width: 480, height: 190 },
  { name: "OCPT", logo: original("ocpt"), width: 429, height: 240 },
  { name: "Innovo Care", ...withoutBackground("innovo-care"), width: 455, height: 240 },
  { name: "Emosp", ...withoutBackground("emosp"), width: 298, height: 240 },
  { name: "Marie Claire Mikobi Services", ...withoutBackground("marie-claire-mikobi"), width: 480, height: 239 },
  { name: "Horizon Print", logo: transparent("horizon-print"), logoDark: original("horizon-print"), width: 480, height: 202 },
  { name: "Panda Design", ...withoutBackground("panda-design"), width: 326, height: 240 },
  { name: "Imany Juicy", logo: original("imany-juicy"), width: 300, height: 240 },
  { name: "MK Cocktail", logo: original("mk-cocktail"), width: 240, height: 240 },
  { name: "Yumi", logo: original("yumi"), width: 394, height: 240 },
  { name: "Luxury Oil by Tshupa", logo: original("luxury-oil"), width: 241, height: 240 },
  { name: "A&E Allure Élégance & Glow", logo: original("allure-elegance"), width: 242, height: 240 },
  { name: "Gemme", ...withoutBackground("gemme"), width: 440, height: 240 },
  { name: "Madone", logo: original("madone"), width: 317, height: 240 },
  { name: "Lou Pearls", ...withoutBackground("lou-pearls"), width: 240, height: 240 },
  { name: "KB Shopping", ...withoutBackground("kb-shopping"), width: 242, height: 240 },
  { name: "Fluxion", logo: transparent("fluxion"), width: 386, height: 240, nameColor: "#8f008b" },
];
