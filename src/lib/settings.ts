import "server-only";
import { unstable_cache } from "next/cache";
import {
  defaultContact,
  defaultSocialLinks,
  type Contact,
  type ContactSettings,
  type SocialLinks,
} from "@/lib/data/settings";
import { prisma } from "@/lib/db";

/** Étiquette du cache : les actions de l'admin la renouvellent après chaque modification. */
export const SETTINGS_TAG = "settings";

const ONE_HOUR = 60 * 60;
const cacheOptions = { tags: [SETTINGS_TAG], revalidate: ONE_HOUR };

/** Réglage enregistré, complété par les valeurs de départ */
async function readSetting<T extends object>(key: "contact" | "social", defaults: T): Promise<T> {
  const row = await prisma.siteSetting.findUnique({ where: { key } });
  return { ...defaults, ...(row?.value as Partial<T> | undefined) };
}

export const readContactSettings = () => readSetting<ContactSettings>("contact", defaultContact);
export const readSocialLinks = () => readSetting<SocialLinks>("social", defaultSocialLinks);

export const getSocialLinks = unstable_cache(readSocialLinks, ["social"], cacheOptions);

/** Espace insécable avant « : », « – », « am » et « pm » : ils ne passent jamais seuls à la ligne suivante. */
const keepTogether = (text: string) => text.replace(/ (?=[:–]|[ap]m\b)/g, "\u00a0");

export const getContact = unstable_cache(
  async (locale: string): Promise<Contact> => {
    const { email, phones, whatsapp, map, ...texts } = await readContactSettings();
    const language = locale === "en" ? "en" : "fr";
    return {
      email,
      phones,
      whatsapp,
      map,
      address: texts.address[language].map(keepTogether),
      shortAddress: keepTogether(texts.shortAddress[language]),
      hours: texts.hours[language].map(keepTogether),
      shortHours: keepTogether(texts.shortHours[language]),
    };
  },
  ["contact"],
  cacheOptions,
);
