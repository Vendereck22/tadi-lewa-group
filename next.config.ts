import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Traductions FR/EN : lit la configuration de src/i18n/request.ts
const withNextIntl = createNextIntlPlugin();

// Vercel ne reçoit pas le fichier .env : les variables se saisissent dans Settings > Environment Variables.
// Un oubli arrête la construction avec un message clair, et la version précédente reste en ligne. Sinon, le site
// serait publié avec une connexion admin ou des photos qui ne marchent pas.
if (process.env.VERCEL) {
  const required = [
    "DATABASE_URL",
    "AUTH_SECRET",
    "NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME",
    "NEXT_PUBLIC_CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
    // Sans elle, le code PIN ne part pas : personne ne pourrait entrer dans l'administration
    "RESEND_API_KEY",
  ];
  const missing = required.filter((name) => !process.env[name]?.trim());
  if (missing.length > 0) {
    throw new Error(`Variables à ajouter dans Vercel (Settings > Environment Variables) : ${missing.join(", ")}`);
  }
  if (!URL.canParse(process.env.DATABASE_URL ?? "")) {
    throw new Error("DATABASE_URL est mal copiée dans Vercel : collez l'adresse sans guillemets.");
  }
}

// En-têtes de sécurité envoyés avec chaque page
const securityHeaders = [
  // Interdit d'afficher le site dans une iframe d'un autre site (clickjacking, ex. sur /admin/login)
  { key: "X-Frame-Options", value: "DENY" },
  // Première brique de CSP, sans risque pour le site : pas d'iframe, pas de <base> ni de plugins,
  // formulaires envoyés seulement à ce site. Une CSP complète (scripts, images…) demandera des tests.
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
  // HTTPS obligatoire pendant 2 ans (ignoré en http://localhost)
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

// Adresses de cet ordinateur sur le réseau local (ex. 192.168.1.80), pour ouvrir le site de
// développement depuis un téléphone. Sans elles, Next refuse d'y envoyer les scripts :
// la page s'affiche, mais le thème, la langue et les menus ne répondent plus.
const localAddresses = Object.values(networkInterfaces())
  .flatMap((addresses) => addresses ?? [])
  .filter(({ family, internal }) => family === "IPv4" && !internal)
  .map(({ address }) => address);

const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  // Développement uniquement
  allowedDevOrigins: localAddresses,
  // En développement, Next écrit dans le terminal les arguments de chaque action serveur :
  // le mot de passe de connexion et les données des formulaires y apparaîtraient en clair.
  logging: { serverFunctions: false },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Caméra permise dans l'administration seulement, pour scanner les badges à l'entrée d'une foire.
      // Toute l'administration : on passe d'une page à l'autre sans rechargement, donc sans nouvel en-tête.
      {
        source: "/admin/:path*",
        headers: [
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), browsing-topics=()" },
        ],
      },
    ];
  },
  // Photos servies via l'optimiseur d'images de Next : public/Images et médiathèque (Cloudinary)
  images: {
    // Uniquement le dossier du site sur notre compte
    remotePatterns: cloudName
      ? [{ protocol: "https", hostname: "res.cloudinary.com", pathname: `/${cloudName}/image/upload/*/tadi-lewa/**`, search: "" }]
      : [],
    // Qualité 90 pour toutes les images (au lieu de 75 par défaut, trop compressé pour les photos)
    qualities: [90],
    // AVIF d'abord (plus léger à qualité égale), WebP pour les navigateurs plus anciens
    formats: ["image/avif", "image/webp"],
  },
  // L'équipe est présentée dans la page À propos
  async redirects() {
    return [
      { source: "/equipe", destination: "/a-propos#equipe", permanent: true },
      { source: "/en/equipe", destination: "/en/a-propos#equipe", permanent: true },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
