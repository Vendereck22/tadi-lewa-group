// Contenu de départ du site. Commande : npm run db:seed
// Ne remplit que ce qui manque : un contenu déjà en base n'est jamais modifié.
import "dotenv/config";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "../src/generated/prisma/client";
import type { Gallery } from "../src/generated/prisma/enums";
import { defaultPagePhotos, defaultPosition, pagePhotoKeys } from "../src/lib/data/page-photos";
import { defaultContact, defaultSocialLinks } from "../src/lib/data/settings";
import { initialGalleries, type InitialPhoto } from "./galleries-seed";
import { initialNews } from "./news-seed";
import { pagePhotoTexts } from "./page-photos-seed";
import { initialPartners } from "./partners-seed";
import { initialStats } from "./stats-seed";
import { initialFounderMessage, initialTeam } from "./team-seed";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL manquant dans .env");
const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });

/** Image de public/ : créée une seule fois, retrouvée par son chemin */
async function localMedia(src: string, alt: { fr: string; en: string }, size?: { width: number; height: number }) {
  const folder = src.split("/").slice(2, -1).join("/") || null;
  const media = await prisma.media.upsert({
    where: { src },
    update: size ?? {},
    create: { provider: "LOCAL", src, altFr: alt.fr, altEn: alt.en, folder, ...size },
  });
  return media.id;
}

async function seedNews() {
  // Les actualités se modifient dans l'admin : on ne remplit que si la table est vide.
  const existing = await prisma.news.count();
  if (existing > 0) {
    console.info(`  actualités : ${existing} déjà en base, non modifiées`);
    return;
  }

  for (const item of initialNews) {
    const imageId = await localMedia(item.image.src, item.image);
    await prisma.news.create({
      data: {
        slug: item.slug,
        titleFr: item.fr.title,
        titleEn: item.en.title,
        excerptFr: item.fr.excerpt,
        excerptEn: item.en.excerpt,
        category: item.category,
        date: item.date ? new Date(`${item.date}T00:00:00Z`) : null,
        imageId,
        facebookUrl: "",
        featured: item.featured ?? false,
        status: "PUBLIE",
        publishedAt: new Date(),
      },
    });
  }
  console.info(`  actualités : ${initialNews.length}`);
}

async function seedPartners() {
  // Les partenaires se modifient dans l'admin : on ne remplit que si la table est vide.
  const existing = await prisma.partner.count();
  if (existing > 0) {
    console.info(`  partenaires : ${existing} déjà en base, non modifiés`);
    return;
  }

  for (const [order, { name, logo, logoDark, width, height, nameColor }] of initialPartners.entries()) {
    const alt = { fr: `Logo ${name}`, en: `${name} logo` };
    const logoId = await localMedia(logo, alt, { width, height });
    const logoDarkId = logoDark && (await localMedia(logoDark, alt, { width, height }));
    await prisma.partner.create({ data: { name, logoId, logoDarkId, nameColor, order } });
  }
  console.info(`  partenaires : ${initialPartners.length}`);
}

async function seedGalleries() {
  for (const [gallery, photosToAdd] of Object.entries(initialGalleries) as [Gallery, InitialPhoto[]][]) {
    // Les galeries se modifient dans l'admin : on ne remplit que celles qui sont vides.
    const existing = await prisma.galleryItem.count({ where: { gallery } });
    if (existing > 0) {
      console.info(`  galerie ${gallery.toLowerCase()} : ${existing} photos déjà en base, non modifiées`);
      continue;
    }

    for (const [order, { key, src, position, width, height, sector, brand, fr, en }] of photosToAdd.entries()) {
      const size = width && height ? { width, height } : undefined;
      const mediaId = await localMedia(src, { fr: fr.alt, en: en.alt }, size);
      await prisma.galleryItem.create({
        data: {
          gallery,
          key,
          mediaId,
          position,
          sector,
          brand,
          titleFr: fr.title,
          titleEn: en.title,
          subtitleFr: fr.subtitle,
          subtitleEn: en.subtitle,
          order,
        },
      });
    }
    console.info(`  galerie ${gallery.toLowerCase()} : ${photosToAdd.length}`);
  }
}

async function seedTeam() {
  // L'équipe se modifie dans l'admin : on ne remplit que si la table est vide.
  const existing = await prisma.teamMember.count();
  if (existing > 0) {
    console.info(`  équipe : ${existing} membres déjà en base, non modifiés`);
    return;
  }

  for (const [order, member] of initialTeam.entries()) {
    const isFounder = member.key === "fondateur";
    await prisma.teamMember.create({
      data: {
        key: member.key,
        name: member.fr.name,
        roleFr: member.fr.role,
        roleEn: member.en.role,
        bioFr: member.fr.bio,
        bioEn: member.en.bio,
        pole: member.pole,
        linkedin: defaultSocialLinks.linkedin,
        email: defaultContact.email,
        isFounder,
        messageFr: isFounder ? initialFounderMessage.fr : null,
        messageEn: isFounder ? initialFounderMessage.en : null,
        order,
      },
    });
  }
  console.info(`  équipe : ${initialTeam.length}`);
}

async function seedStats() {
  // Les chiffres se modifient dans l'admin : on ne remplit que si la table est vide.
  const existing = await prisma.stat.count();
  if (existing > 0) {
    console.info(`  chiffres clés : ${existing} déjà en base, non modifiés`);
    return;
  }

  await prisma.stat.createMany({ data: initialStats.map((stat, order) => ({ ...stat, order })) });
  console.info(`  chiffres clés : ${initialStats.length}`);
}

async function seedPagePhotos() {
  const existing = await prisma.pagePhoto.findMany({ select: { key: true } });
  const missing = pagePhotoKeys.filter((key) => !existing.some((photo) => photo.key === key));
  for (const key of missing) {
    const mediaId = await localMedia(defaultPagePhotos[key], pagePhotoTexts[key]);
    await prisma.pagePhoto.create({ data: { key, mediaId, position: defaultPosition(key) } });
  }
  console.info(`  photos des pages : ${missing.length} ajoutées, ${existing.length} déjà en base`);
}

async function seedSettings() {
  const { count } = await prisma.siteSetting.createMany({
    data: [
      { key: "contact", value: defaultContact },
      { key: "social", value: defaultSocialLinks },
    ],
    skipDuplicates: true,
  });
  console.info(`  paramètres : ${count} ajoutés`);
}

async function main() {
  console.info("Remplissage de la base…");
  await seedNews();
  await seedPartners();
  await seedGalleries();
  await seedTeam();
  await seedStats();
  await seedPagePhotos();
  await seedSettings();
  console.info("Terminé.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
