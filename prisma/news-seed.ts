import type { NewsCategory } from "../src/generated/prisma/client";

type InitialNews = {
  slug: string;
  date: string | null;
  category: NewsCategory;
  image: { src: string; fr: string; en: string };
  featured?: boolean;
  fr: { title: string; excerpt: string };
  en: { title: string; excerpt: string };
};

// Actualités de départ, pour une base vide. Ensuite, elles se gèrent dans l'admin.
export const initialNews: InitialNews[] = [
  {
    slug: "presentation-equipe",
    date: "2026-01-27",
    category: "evenement",
    image: {
      src: "/Images/evenements/remise-de-prix/remise-de-prix-01.jpeg",
      fr: "Photo de groupe des lauréats sur scène",
      en: "Group photo of the award winners on stage",
    },
    featured: true,
    fr: {
      title: "Présentation de l’équipe",
      excerpt: "Les visages de l’équipe qui organise nos événements et accompagne nos entrepreneurs.",
    },
    en: {
      title: "Meet the team",
      excerpt: "Meet the people who organise our events and support our entrepreneurs.",
    },
  },
  {
    slug: "made-in-congo-2",
    date: "2026-01-16",
    category: "evenement",
    image: {
      src: "/Images/evenements/ambiance-decor/ambiance-decor-07.jpeg",
      fr: "Banderole d’accueil de la foire entrepreneuriale MADE IN CONGO, 2e édition, avec les logos des partenaires",
      en: "Welcome banner of the MADE IN CONGO entrepreneurship fair, 2nd edition, with partner logos",
    },
    fr: {
      title: "MADE IN CONGO – 2e édition",
      excerpt: "La foire entrepreneuriale qui met en valeur le savoir-faire congolais.",
    },
    en: {
      title: "MADE IN CONGO – 2nd edition",
      excerpt: "The entrepreneurship fair showcasing Congolese know-how.",
    },
  },
  {
    slug: "preparation-entrepreneurs",
    date: "2026-01-26",
    category: "formation",
    image: {
      src: "/Images/formations-ateliers/formations-ateliers-01.jpeg",
      fr: "Entrepreneurs réunis pour une séance de formation",
      en: "Entrepreneurs gathered for a training session",
    },
    fr: {
      title: "Préparation avec nos entrepreneurs",
      excerpt: "Séances de travail pour préparer les exposants à la foire.",
    },
    en: {
      title: "Preparing with our entrepreneurs",
      excerpt: "Working sessions to get exhibitors ready for the fair.",
    },
  },
  {
    slug: "intervenants",
    date: "2026-01-27",
    category: "evenement",
    image: {
      src: "/Images/evenements/conferences-panels/conferences-panels-30.jpeg",
      fr: "Une intervenante prend la parole au pupitre",
      en: "A speaker takes the floor at the lectern",
    },
    fr: {
      title: "Nos intervenants",
      excerpt: "Des experts et personnalités engagés pour partager leur expérience.",
    },
    en: {
      title: "Our speakers",
      excerpt: "Committed experts and leaders sharing their experience.",
    },
  },
  {
    slug: "foire-conference",
    date: "2026-01-27",
    category: "evenement",
    image: {
      src: "/Images/hero-section/hero-section-06.jpeg",
      fr: "Le public assiste à un panel de la foire entrepreneuriale",
      en: "The audience follows a panel at the entrepreneurship fair",
    },
    fr: {
      title: "Foire entrepreneuriale & conférence : un succès collectif",
      excerpt: "Retour sur une journée riche en échanges, rencontres et opportunités.",
    },
    en: {
      title: "Entrepreneurship fair & conference: a shared success",
      excerpt: "Looking back on a day full of exchanges, meetings and opportunities.",
    },
  },
  {
    slug: "merci-equipe",
    date: "2026-01-27",
    category: "archives",
    image: {
      src: "/Images/evenements/remise-de-prix/remise-de-prix-26.jpeg",
      fr: "Un grand groupe de participants réuni sur scène",
      en: "A large group of participants together on stage",
    },
    fr: {
      title: "Derrière chaque succès, une équipe extraordinaire",
      excerpt: "Merci à toute l’équipe qui a rendu ces événements possibles.",
    },
    en: {
      title: "Behind every success, an outstanding team",
      excerpt: "Thank you to the whole team who made these events possible.",
    },
  },
  {
    slug: "prochain-projet",
    date: null,
    category: "projet_a_venir",
    image: {
      src: "/Images/hero-section/hero-section-08.jpeg",
      fr: "La scène de la foire MADE IN CONGO prête à accueillir les panels",
      en: "The MADE IN CONGO fair stage ready for the panels",
    },
    fr: {
      title: "[Titre du prochain projet]",
      excerpt: "[Présentez ici le prochain événement ou projet du groupe.]",
    },
    en: {
      title: "[Title of the next project]",
      excerpt: "[Present the group’s next event or project here.]",
    },
  },
];
