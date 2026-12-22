import { z } from "zod";
import type { ContactSettings, SocialLinks, SocialNetwork } from "@/lib/data/settings";

export const settingsPath = "/admin/parametres";

export const settingsTabs = [
  { slug: "coordonnees", label: "Coordonnées" },
  { slug: "reseaux", label: "Réseaux sociaux" },
  { slug: "photos", label: "Photos" },
] as const;

export type SettingsTab = (typeof settingsTabs)[number]["slug"];

export const settingsHref = (tab: SettingsTab) => `${settingsPath}?onglet=${tab}`;

export function readSettingsTab(value: string | string[] | undefined): SettingsTab {
  return settingsTabs.find((tab) => tab.slug === value)?.slug ?? "coordonnees";
}

export const contactLimits = { line: 45, addressLines: 4, hoursLines: 7, shortAddress: 70, shortHours: 30, map: 150 };

const REQUIRED = "À remplir (2 caractères minimum)";

const splitLines = (text: string) => text.split("\n").map((line) => line.trim()).filter(Boolean);

const linesSchema = (maxLines: number) =>
  z
    .string()
    .max(1000)
    .refine((text) => splitLines(text).length > 0, REQUIRED)
    .refine((text) => splitLines(text).length <= maxLines, `${maxLines} lignes maximum`)
    .refine(
      (text) => splitLines(text).every((line) => line.length <= contactLimits.line),
      `${contactLimits.line} caractères maximum par ligne`,
    );

const shortSchema = (max: number) => z.string().trim().min(2, REQUIRED).max(max, `${max} caractères maximum`);

function isPhone(text: string) {
  const digits = text.replace(/\D/g, "").length;
  return /^\+[\d\s().-]{8,24}$/.test(text) && digits >= 8 && digits <= 15;
}

const PHONE_ERROR = "Numéro avec l'indicatif du pays (ex. +243 812 345 678)";
const phoneSchema = z.string().trim().refine(isPhone, PHONE_ERROR);
const optionalPhoneSchema = z.string().trim().refine((text) => text === "" || isPhone(text), PHONE_ERROR);

export const contactFormSchema = z.object({
  email: z.email("Adresse email invalide").max(100),
  phone: phoneSchema,
  secondPhone: optionalPhoneSchema,
  whatsapp: optionalPhoneSchema,
  /** Une ligne du site par ligne du champ */
  addressFr: linesSchema(contactLimits.addressLines),
  addressEn: linesSchema(contactLimits.addressLines),
  shortAddressFr: shortSchema(contactLimits.shortAddress),
  shortAddressEn: shortSchema(contactLimits.shortAddress),
  hoursFr: linesSchema(contactLimits.hoursLines),
  hoursEn: linesSchema(contactLimits.hoursLines),
  shortHoursFr: shortSchema(contactLimits.shortHours),
  shortHoursEn: shortSchema(contactLimits.shortHours),
  map: shortSchema(contactLimits.map),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export function toContactForm(contact: ContactSettings): ContactFormValues {
  return {
    email: contact.email,
    phone: contact.phones[0] ?? "",
    secondPhone: contact.phones[1] ?? "",
    whatsapp: contact.whatsapp,
    addressFr: contact.address.fr.join("\n"),
    addressEn: contact.address.en.join("\n"),
    shortAddressFr: contact.shortAddress.fr,
    shortAddressEn: contact.shortAddress.en,
    hoursFr: contact.hours.fr.join("\n"),
    hoursEn: contact.hours.en.join("\n"),
    shortHoursFr: contact.shortHours.fr,
    shortHoursEn: contact.shortHours.en,
    map: contact.map,
  };
}

export function toContactSettings(values: ContactFormValues): ContactSettings {
  return {
    email: values.email,
    phones: [values.phone, values.secondPhone].filter(Boolean),
    whatsapp: values.whatsapp,
    address: { fr: splitLines(values.addressFr), en: splitLines(values.addressEn) },
    shortAddress: { fr: values.shortAddressFr, en: values.shortAddressEn },
    hours: { fr: splitLines(values.hoursFr), en: splitLines(values.hoursEn) },
    shortHours: { fr: values.shortHoursFr, en: values.shortHoursEn },
    map: values.map,
  };
}

export const socialNetworkInfo: Record<SocialNetwork, { label: string; hosts: string[]; example: string }> = {
  facebook: { label: "Facebook", hosts: ["facebook.com", "fb.com"], example: "https://www.facebook.com/votre-page" },
  linkedin: { label: "LinkedIn", hosts: ["linkedin.com"], example: "https://www.linkedin.com/company/votre-page" },
  youtube: { label: "YouTube", hosts: ["youtube.com", "youtu.be"], example: "https://www.youtube.com/@votre-chaine" },
};

/** Vrai pour l'adresse d'une page du réseau, pas pour l'accueil du réseau lui-même */
export function isNetworkPage(network: SocialNetwork, text: string) {
  if (!URL.canParse(text)) return false;
  const { protocol, hostname, pathname } = new URL(text);
  const known = socialNetworkInfo[network].hosts.some((host) => hostname === host || hostname.endsWith(`.${host}`));
  return protocol === "https:" && known && pathname.length > 1;
}

const networkSchema = (network: SocialNetwork) =>
  z
    .string()
    .trim()
    .max(300)
    .refine(
      (text) => text === "" || isNetworkPage(network, text),
      `Indiquez l'adresse de votre page (ex. ${socialNetworkInfo[network].example})`,
    );

export const socialFormSchema = z.object({
  facebook: networkSchema("facebook"),
  linkedin: networkSchema("linkedin"),
  youtube: networkSchema("youtube"),
});

export type SocialFormValues = z.infer<typeof socialFormSchema>;

export function toSocialForm(links: SocialLinks): SocialFormValues {
  return { facebook: links.facebook ?? "", linkedin: links.linkedin ?? "", youtube: links.youtube ?? "" };
}

export function toSocialLinks(values: SocialFormValues): SocialLinks {
  return { facebook: values.facebook || null, linkedin: values.linkedin || null, youtube: values.youtube || null };
}
