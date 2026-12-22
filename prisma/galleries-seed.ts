import type { Gallery } from "../src/generated/prisma/enums";
import type { EntrepreneurSector } from "../src/lib/data/galleries";

type Texts = { alt: string; title?: string; subtitle?: string };

export type InitialPhoto = {
  key: string;
  src: string;
  /** Cadrage dans la carte (CSS object-position) */
  position?: string;
  width?: number;
  height?: number;
  sector?: EntrepreneurSector;
  brand?: string;
  fr: Texts;
  en: Texts;
};

// Galeries de départ, pour une base vide. Ensuite, elles se gèrent dans l'admin.
export const initialGalleries: Record<Gallery, InitialPhoto[]> = {
  REALISATIONS: [
    {
      key: "awards",
      src: "/Images/evenements/remise-de-prix/remise-de-prix-21.jpeg",
      position: "55% 50%",
      fr: {
        title: "Des entrepreneurs récompensés",
        subtitle: "Remise de prix",
        alt: "Remise d’un trophée à une lauréate sur la scène de la foire MADE IN CONGO",
      },
      en: {
        title: "Entrepreneurs rewarded",
        subtitle: "Awards",
        alt: "A trophy handed to a winner on the MADE IN CONGO fair stage",
      },
    },
    {
      key: "panels",
      src: "/Images/evenements/conferences-panels/conferences-panels-13.jpeg",
      position: "30% 50%",
      fr: {
        title: "Panels d’experts",
        subtitle: "Conférences",
        alt: "Un panéliste prend la parole lors d’un débat sur scène",
      },
      en: {
        title: "Expert panels",
        subtitle: "Conferences",
        alt: "A panellist speaks during an on-stage discussion",
      },
    },
    {
      key: "fair",
      src: "/Images/entrepreneuriat/stands-exposants/stands-exposants-28.jpeg",
      position: "50% 50%",
      fr: {
        title: "Des stands pour se faire connaître",
        subtitle: "Foire MADE IN CONGO",
        alt: "Deux exposants devant leur stand de chapeaux et accessoires en wax",
      },
      en: {
        title: "Stands to get noticed",
        subtitle: "MADE IN CONGO fair",
        alt: "Two exhibitors in front of their stand of wax hats and accessories",
      },
    },
    {
      key: "workshops",
      src: "/Images/formations-ateliers/formations-ateliers-07.jpeg",
      position: "50% 50%",
      fr: {
        title: "Ateliers de préparation",
        subtitle: "Formation",
        alt: "Entrepreneurs réunis autour d’une grande table pour un atelier",
      },
      en: {
        title: "Preparation workshops",
        subtitle: "Training",
        alt: "Entrepreneurs gathered around a large table for a workshop",
      },
    },
    {
      key: "culture",
      src: "/Images/evenements/ambiance-decor/ambiance-decor-03.jpeg",
      position: "45% 50%",
      fr: {
        title: "La culture congolaise à l’honneur",
        subtitle: "Animation",
        alt: "Danseuses en tenue traditionnelle accompagnées d’un tambour",
      },
      en: {
        title: "Celebrating Congolese culture",
        subtitle: "Entertainment",
        alt: "Dancers in traditional dress accompanied by a drummer",
      },
    },
    {
      key: "audience",
      src: "/Images/hero-section/hero-section-03.jpeg",
      position: "50% 50%",
      fr: {
        title: "Un public au rendez-vous",
        subtitle: "Événement",
        alt: "Une salle comble suit les interventions de la foire",
      },
      en: {
        title: "A packed audience",
        subtitle: "Event",
        alt: "A full room follows the talks at the fair",
      },
    },
    {
      key: "innovation",
      src: "/Images/entrepreneuriat/stands-exposants/stands-exposants-18.jpeg",
      position: "60% 50%",
      fr: {
        title: "Tech et réalité virtuelle",
        subtitle: "Innovation",
        alt: "Stand de démonstration de jeux vidéo et de réalité virtuelle en plein air",
      },
      en: {
        title: "Tech and virtual reality",
        subtitle: "Innovation",
        alt: "Outdoor video game and virtual reality demo stand",
      },
    },
    {
      key: "localProducts",
      src: "/Images/entrepreneuriat/stands-exposants/stands-exposants-23.jpeg",
      position: "50% 40%",
      fr: {
        title: "Le savoir-faire local",
        subtitle: "Produits locaux",
        alt: "Une exposante présente ses jus artisanaux sur son stand",
      },
      en: {
        title: "Local know-how",
        subtitle: "Local products",
        alt: "An exhibitor presents her homemade juices at her stand",
      },
    },
    {
      key: "health",
      src: "/Images/entrepreneuriat/stands-exposants/stands-exposants-43.jpeg",
      position: "55% 50%",
      fr: {
        title: "Dépistage gratuit sur place",
        subtitle: "Santé",
        alt: "Des soignants réalisent un dépistage auprès d’un visiteur",
      },
      en: {
        title: "Free on-site screening",
        subtitle: "Health",
        alt: "Health workers carry out a screening for a visitor",
      },
    },
    {
      key: "networking",
      src: "/Images/evenements/networking/networking-06.jpeg",
      position: "50% 40%",
      fr: {
        title: "Des rencontres qui comptent",
        subtitle: "Networking",
        alt: "Participants en pleine discussion lors d’un temps d’échange",
      },
      en: {
        title: "Meetings that matter",
        subtitle: "Networking",
        alt: "Participants in conversation during a networking break",
      },
    },
    {
      key: "winners",
      src: "/Images/evenements/remise-de-prix/remise-de-prix-09.jpeg",
      position: "50% 50%",
      fr: {
        title: "Nos lauréats",
        subtitle: "Remise de prix",
        alt: "Lauréats posant avec leurs trophées sur scène",
      },
      en: {
        title: "Our winners",
        subtitle: "Awards",
        alt: "Winners posing with their trophies on stage",
      },
    },
    {
      key: "exhibition",
      src: "/Images/entrepreneuriat/stands-exposants/stands-exposants-16.jpeg",
      position: "50% 50%",
      fr: {
        title: "L’espace exposition",
        subtitle: "Foire MADE IN CONGO",
        alt: "Stands sous tentes blanches avec t-shirts J’aime RDC dans l’espace exposition de la foire",
      },
      en: {
        title: "The exhibition area",
        subtitle: "MADE IN CONGO fair",
        alt: "Stands under white tents with I love DRC T-shirts in the fair’s exhibition area",
      },
    },
  ],
  PANELISTES: [
    {
      key: "p01",
      src: "/Images/evenements/conferences-panels/conferences-panels-03.jpeg",
      position: "38% 30%",
      fr: { alt: "Un panéliste partage son expérience lors d’un débat sur scène" },
      en: { alt: "A panellist shares his experience during an on-stage discussion" },
    },
    {
      key: "p02",
      src: "/Images/evenements/conferences-panels/conferences-panels-04.jpeg",
      position: "55% 30%",
      fr: { alt: "Un intervenant en costume sombre prend la parole au micro" },
      en: { alt: "A speaker in a dark suit takes the microphone" },
    },
    {
      key: "p03",
      src: "/Images/evenements/conferences-panels/conferences-panels-11.jpeg",
      position: "52% 30%",
      fr: { alt: "Un intervenant en veste blanche répond aux questions du public" },
      en: { alt: "A speaker in a white jacket answers questions from the audience" },
    },
    {
      key: "p04",
      src: "/Images/evenements/conferences-panels/conferences-panels-12.jpeg",
      position: "50% 30%",
      fr: { alt: "Un panéliste en costume clair s’exprime au micro" },
      en: { alt: "A panellist in a light suit speaks into the microphone" },
    },
    {
      key: "p05",
      src: "/Images/evenements/conferences-panels/conferences-panels-17.jpeg",
      position: "50% 30%",
      fr: { alt: "Un intervenant en chemise violette échange avec la salle" },
      en: { alt: "A speaker in a purple shirt engages with the room" },
    },
    {
      key: "p06",
      src: "/Images/evenements/conferences-panels/conferences-panels-20.jpeg",
      position: "38% 30%",
      fr: { alt: "Une panéliste prend la parole lors d’un débat" },
      en: { alt: "A panellist speaks during a discussion" },
    },
    {
      key: "p07",
      src: "/Images/evenements/conferences-panels/conferences-panels-29.jpeg",
      position: "50% 30%",
      fr: { alt: "Un intervenant à lunettes partage son point de vue" },
      en: { alt: "A speaker with glasses shares his point of view" },
    },
    {
      key: "p08",
      src: "/Images/evenements/conferences-panels/conferences-panels-32.jpeg",
      position: "45% 25%",
      fr: { alt: "Un orateur s’adresse au public depuis le pupitre" },
      en: { alt: "A speaker addresses the audience from the lectern" },
    },
    {
      key: "p09",
      src: "/Images/evenements/conferences-panels/conferences-panels-08.jpeg",
      position: "80% 30%",
      fr: { alt: "Un panéliste répond au micro face au public" },
      en: { alt: "A panellist answers into the microphone facing the audience" },
    },
    {
      key: "p10",
      src: "/Images/evenements/conferences-panels/conferences-panels-21.jpeg",
      position: "60% 30%",
      fr: { alt: "Une intervenante s’adresse au public au micro" },
      en: { alt: "A speaker addresses the audience with a microphone" },
    },
    {
      key: "p11",
      src: "/Images/evenements/conferences-panels/conferences-panels-30.jpeg",
      position: "42% 25%",
      fr: { alt: "Une oratrice prend la parole au pupitre de la foire" },
      en: { alt: "A speaker takes the floor at the fair’s lectern" },
    },
    {
      key: "p12",
      src: "/Images/evenements/conferences-panels/conferences-panels-19.jpeg",
      position: "35% 45%",
      fr: { alt: "Un panéliste intervient lors d’une table ronde" },
      en: { alt: "A panellist speaks during a round table" },
    },
  ],
  ENTREPRENEURS: [
    {
      key: "liqueur",
      src: "/Images/entrepreneuriat/produits-locaux/produits-locaux-02.jpeg",
      position: "50% 30%", sector: "alimentation",
      fr: {
        title: "Liqueur artisanale",
        subtitle: "Une entrepreneuse présente sa liqueur locale.",
        alt: "Une entrepreneuse en chemisier rose présente une bouteille de liqueur artisanale",
      },
      en: {
        title: "Craft liqueur",
        subtitle: "An entrepreneur presents her local liqueur.",
        alt: "An entrepreneur in a pink blouse presents a bottle of craft liqueur",
      },
    },
    {
      key: "munkoyo",
      src: "/Images/entrepreneuriat/produits-locaux/produits-locaux-01.jpeg",
      position: "45% 50%", sector: "alimentation", brand: "Munkoyo",
      fr: {
        title: "Munkoyo",
        subtitle: "Boisson traditionnelle mise en bouteille.",
        alt: "Bouteille de Munkoyo et verre servi sur une table",
      },
      en: {
        title: "Munkoyo",
        subtitle: "A traditional drink, now bottled.",
        alt: "A bottle of Munkoyo and a served glass on a table",
      },
    },
    {
      key: "tropikin",
      src: "/Images/entrepreneuriat/stands-exposants/stands-exposants-22.jpeg",
      position: "50% 50%", sector: "alimentation", brand: "Tropikin",
      fr: {
        title: "Tropikin",
        subtitle: "Jus naturels et rafraîchissants.",
        alt: "Stand Tropikin avec ses jus et son affiche de prix",
      },
      en: {
        title: "Tropikin",
        subtitle: "Natural, refreshing juices.",
        alt: "Tropikin stand with its juices and price poster",
      },
    },
    {
      key: "mkCocktail",
      src: "/Images/entrepreneuriat/produits-locaux/produits-locaux-16.jpeg",
      position: "55% 50%", sector: "alimentation", brand: "MK Cocktail",
      fr: {
        title: "MK Cocktail",
        subtitle: "Cocktails et boissons fraîches sur place.",
        alt: "Stand MK Cocktail avec jus, gobelets et pancarte",
      },
      en: {
        title: "MK Cocktail",
        subtitle: "Cocktails and cold drinks on site.",
        alt: "MK Cocktail stand with juices, cups and sign",
      },
    },
    {
      key: "freewoman",
      src: "/Images/entrepreneuriat/stands-exposants/stands-exposants-25.jpeg",
      position: "50% 35%", sector: "beaute", brand: "Freewoman",
      fr: {
        title: "Freewoman",
        subtitle: "Serviettes hygiéniques confortables.",
        alt: "Kakémono Freewoman présentant des serviettes hygiéniques",
      },
      en: {
        title: "Freewoman",
        subtitle: "Comfortable sanitary pads.",
        alt: "Freewoman roll-up banner presenting sanitary pads",
      },
    },
    {
      key: "cosmetics",
      src: "/Images/entrepreneuriat/stands-exposants/stands-exposants-14.jpeg",
      position: "40% 50%", sector: "beaute",
      fr: {
        title: "Soins et cosmétiques",
        subtitle: "Conseils et démonstration aux visiteuses.",
        alt: "Une exposante présente ses produits cosmétiques à des visiteuses",
      },
      en: {
        title: "Care and cosmetics",
        subtitle: "Advice and demos for visitors.",
        alt: "An exhibitor presents her cosmetics to visitors",
      },
    },
    {
      key: "skincare",
      src: "/Images/entrepreneuriat/produits-locaux/produits-locaux-23.jpeg",
      position: "50% 50%", sector: "beaute",
      fr: {
        title: "Soins du corps",
        subtitle: "Une gamme complète de produits de soin.",
        alt: "Table garnie de laits, crèmes et produits de soin",
      },
      en: {
        title: "Body care",
        subtitle: "A full range of skincare products.",
        alt: "Table filled with lotions, creams and skincare products",
      },
    },
    {
      key: "perfumes",
      src: "/Images/entrepreneuriat/produits-locaux/produits-locaux-03.jpeg",
      position: "40% 50%", sector: "beaute",
      fr: {
        title: "Parfums",
        subtitle: "Coffrets et fragrances en vitrine.",
        alt: "Coffrets de parfums exposés sur un stand",
      },
      en: {
        title: "Perfumes",
        subtitle: "Gift boxes and fragrances on display.",
        alt: "Perfume gift boxes displayed on a stand",
      },
    },
    {
      key: "wax",
      src: "/Images/entrepreneuriat/stands-exposants/stands-exposants-39.jpeg",
      position: "50% 50%", sector: "mode",
      fr: {
        title: "Sacs en wax",
        subtitle: "Maroquinerie aux motifs africains.",
        alt: "Stand de sacs et pochettes aux tissus wax colorés",
      },
      en: {
        title: "Wax bags",
        subtitle: "Leather goods with African prints.",
        alt: "Stand of bags and clutches in colourful wax fabrics",
      },
    },
    {
      key: "kendoWax",
      src: "/Images/entrepreneuriat/produits-locaux/produits-locaux-21.jpeg",
      position: "50% 40%", sector: "mode", brand: "Kendo Wax",
      fr: {
        title: "Kendo Wax",
        subtitle: "Chapeaux et éventails en wax.",
        alt: "Chapeaux et éventails en wax sur le stand Kendo Wax",
      },
      en: {
        title: "Kendo Wax",
        subtitle: "Wax hats and hand fans.",
        alt: "Wax hats and fans at the Kendo Wax stand",
      },
    },
    {
      key: "bridal",
      src: "/Images/entrepreneuriat/produits-locaux/produits-locaux-13.jpeg",
      position: "35% 50%", sector: "mode",
      fr: {
        title: "Robes de mariée",
        subtitle: "Création de robes sur mesure.",
        alt: "Deux robes de mariée blanches exposées sur des mannequins",
      },
      en: {
        title: "Wedding dresses",
        subtitle: "Made-to-measure gowns.",
        alt: "Two white wedding dresses displayed on mannequins",
      },
    },
    {
      key: "jewellery",
      src: "/Images/entrepreneuriat/produits-locaux/produits-locaux-17.jpeg",
      position: "45% 50%", sector: "mode",
      fr: {
        title: "Bijoux",
        subtitle: "Colliers et parures dorées.",
        alt: "Colliers et bijoux dorés dans des écrins rouges",
      },
      en: {
        title: "Jewellery",
        subtitle: "Gold necklaces and sets.",
        alt: "Gold necklaces and jewellery in red cases",
      },
    },
  ],
  VOYAGES: [
    {
      key: "lake",
      src: "/Images/equipe-portraits/equipe-portraits-02.jpeg",
      width: 1080, height: 1080,
      fr: {
        title: "Au bord du lac Kivu",
        subtitle: "Est de la RDC",
        alt: "Un voyageur debout sur un rocher face au lac Kivu",
      },
      en: {
        title: "On the shore of Lake Kivu",
        subtitle: "Eastern DRC",
        alt: "A traveller standing on a rock facing Lake Kivu",
      },
    },
    {
      key: "cathedral",
      src: "/Images/kinshasa-divers/kinshasa-divers-01.jpeg",
      width: 1920, height: 2560,
      fr: {
        title: "Notre-Dame du Congo",
        subtitle: "Kinshasa",
        alt: "La cathédrale Notre-Dame du Congo à Kinshasa",
      },
      en: {
        title: "Notre-Dame du Congo",
        subtitle: "Kinshasa",
        alt: "The Notre-Dame du Congo cathedral in Kinshasa",
      },
    },
    {
      key: "hotel",
      src: "/Images/equipe-portraits/equipe-portraits-03.jpeg",
      width: 1080, height: 1080,
      fr: {
        title: "Art et culture",
        subtitle: "Hôtel à Kinshasa",
        alt: "Un voyageur devant une grande fresque colorée dans le hall d’un hôtel",
      },
      en: {
        title: "Art and culture",
        subtitle: "Hotel in Kinshasa",
        alt: "A traveller in front of a large colourful mural in a hotel lobby",
      },
    },
    {
      key: "lodge",
      src: "/Images/equipe-portraits/equipe-portraits-04.jpeg",
      width: 1080, height: 1080,
      fr: {
        title: "Escale nature",
        subtitle: "Lodge en RDC",
        alt: "Un voyageur dans le jardin verdoyant d’un lodge",
      },
      en: {
        title: "Nature stopover",
        subtitle: "Lodge in the DRC",
        alt: "A traveller in the lush garden of a lodge",
      },
    },
    {
      key: "businessVisit",
      src: "/Images/partenariats/partenariats-02.jpeg",
      width: 1920, height: 2560,
      fr: {
        title: "Mission d’affaires",
        subtitle: "Siège de la FEC, Kinshasa",
        alt: "Deux membres de l’équipe devant le siège de la Fédération des Entreprises du Congo",
      },
      en: {
        title: "Business mission",
        subtitle: "FEC headquarters, Kinshasa",
        alt: "Two team members outside the Federation of Congolese Enterprises headquarters",
      },
    },
    {
      key: "transport",
      src: "/Images/kinshasa-divers/kinshasa-divers-02.jpeg",
      width: 1078, height: 720,
      fr: {
        title: "Transport organisé",
        subtitle: "Déplacements en groupe",
        alt: "Un minibus blanc prêt pour un transfert de groupe",
      },
      en: {
        title: "Organised transport",
        subtitle: "Group transfers",
        alt: "A white minibus ready for a group transfer",
      },
    },
  ],
};
