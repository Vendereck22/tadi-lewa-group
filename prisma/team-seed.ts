import type { TeamPole } from "../src/lib/data/team";

type InitialMember = {
  key: string;
  pole: TeamPole;
  fr: { name: string; role: string; bio: string };
  en: { role: string; bio: string };
};

// Équipe de départ, pour une base vide. Ensuite, elle se gère dans l'admin.
export const initialTeam: InitialMember[] = [
  {
    key: "fondateur",
    pole: "direction",
    fr: { name: "[Nom et prénom]", role: "Fondateur & Gérant", bio: "[Parcours, expertise et rôle dans le groupe.]" },
    en: { role: "Founder & Managing Director", bio: "[Background, expertise and role in the group.]" },
  },
  {
    key: "operations",
    pole: "direction",
    fr: { name: "[Nom et prénom]", role: "[Directeur(trice) des opérations]", bio: "[Parcours, expertise et rôle dans le groupe.]" },
    en: { role: "[Operations Director]", bio: "[Background, expertise and role in the group.]" },
  },
  {
    key: "accompagnement",
    pole: "programmes",
    fr: { name: "[Nom et prénom]", role: "[Responsable accompagnement]", bio: "[Suivi et coaching des entrepreneurs.]" },
    en: { role: "[Entrepreneur Support Manager]", bio: "[Follow-up and coaching of entrepreneurs.]" },
  },
  {
    key: "formation",
    pole: "programmes",
    fr: { name: "[Nom et prénom]", role: "[Formateur(trice)]", bio: "[Animation des sessions de formation.]" },
    en: { role: "[Trainer]", bio: "[Running training sessions.]" },
  },
  {
    key: "evenements",
    pole: "evenements",
    fr: { name: "[Nom et prénom]", role: "[Responsable événements]", bio: "[Organisation de MADE IN CONGO et des foires.]" },
    en: { role: "[Events Manager]", bio: "[Organising MADE IN CONGO and the fairs.]" },
  },
  {
    key: "partenariats",
    pole: "evenements",
    fr: { name: "[Nom et prénom]", role: "[Chargé(e) des partenariats]", bio: "[Relations avec les sponsors et partenaires.]" },
    en: { role: "[Partnerships Officer]", bio: "[Relations with sponsors and partners.]" },
  },
  {
    key: "communication",
    pole: "communication",
    fr: { name: "[Nom et prénom]", role: "[Responsable communication]", bio: "[Réseaux sociaux, image et relations presse.]" },
    en: { role: "[Communications Manager]", bio: "[Social media, brand image and press relations.]" },
  },
  {
    key: "photo-video",
    pole: "communication",
    fr: { name: "[Nom et prénom]", role: "[Photographe / vidéaste]", bio: "[Couverture des événements et contenus.]" },
    en: { role: "[Photographer / videographer]", bio: "[Event coverage and content.]" },
  },
];

/** Mot du fondateur (membre « fondateur ») */
export const initialFounderMessage = {
  fr: "[Le message du fondateur : sa conviction, pourquoi il a créé TADI LEWA GROUP et ce qu’il souhaite apporter aux entrepreneurs congolais.]",
  en: "[The founder’s message: their belief, why they created TADI LEWA GROUP and what they want to bring to Congolese entrepreneurs.]",
};
