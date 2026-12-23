# TADI LEWA GROUP — site web

Site vitrine bilingue (français / anglais) de TADI LEWA GROUP SARLU et son espace d'administration.

## Stack

- **Next.js 16** (App Router, React 19, React Compiler) et **TypeScript**
- **Tailwind CSS 4** et composants **shadcn/ui** (Radix)
- **next-intl** pour les traductions (`messages/fr.json`, `messages/en.json`)
- **Prisma 7** sur **PostgreSQL** (Neon)
- **Auth.js 5** pour l'espace d'administration
- **Cloudinary** pour les images envoyées depuis l'administration
- **Resend** pour les emails : code PIN de l'administration, newsletter, badges et formulaire de contact

## Démarrage

Prérequis : Node.js 20 ou plus récent, une base PostgreSQL.

```bash
npm install
cp .env.example .env   # puis renseigner les valeurs
npm run db:deploy      # applique les migrations
npm run db:seed        # importe le contenu actuel du site
npm run admin:create   # crée le premier compte administrateur
npm run dev
```

Le site est servi sur http://localhost:3000, l'administration sur http://localhost:3000/admin.
Depuis un téléphone sur le même Wi-Fi, utiliser l'adresse « Network » affichée au démarrage. Si l'ordinateur
change de réseau, relancer `npm run dev`.

## Variables d'environnement

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | Connexion PostgreSQL « pooled », utilisée par le site |
| `DIRECT_URL` | Connexion directe, utilisée par les migrations Prisma |
| `AUTH_SECRET` | Clé de chiffrement des sessions (`openssl rand -base64 33`) |
| `AUTH_URL` | URL publique du site, hors Vercel uniquement |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Compte Cloudinary |
| `NEXT_PUBLIC_CLOUDINARY_API_KEY` | Clé publique Cloudinary |
| `CLOUDINARY_API_SECRET` | Clé secrète Cloudinary (serveur uniquement) |
| `RESEND_API_KEY` | Clé Resend, pour l'envoi des emails |
| `MAIL_FROM` | Adresse d'expédition, si ce n'est pas `contact@tadilewagroup.com` |

## Envoi des emails

Tous les emails partent par [Resend](https://resend.com) (`src/lib/mail.ts`), depuis `contact@tadilewagroup.com` : code PIN
de l'administration, messages groupés, badges, formulaire de contact. Les réponses arrivent dans la boîte Infomaniak.

1. Dans Resend, Domains : ajouter `tadilewagroup.com`, puis copier chez Infomaniak (Manager, zone DNS du domaine) les
   enregistrements affichés. Ils s'ajoutent à ceux d'Infomaniak, qui ne changent pas : la boîte `contact@` continue de
   recevoir ses emails. Sans eux, Resend refuse l'envoi, et le domaine demande de rejeter les messages (DMARC).
2. Dans Resend, API Keys : créer une clé « Sending access », puis la mettre dans `RESEND_API_KEY`.

L'offre gratuite envoie 100 emails par jour et 3 000 par mois, codes PIN compris. À la limite, un message groupé
s'arrête et peut être repris le lendemain. Une adresse qui n'existe pas se voit dans Resend (Emails, « Bounced »), pas dans
l'administration.

## Messages groupés

Dans l'administration, on coche des abonnés (Newsletter) ou des exposants (Inscriptions, Exposants), puis on écrit un
message. Il part par Resend, un email par personne. Les deux publics partagent le même code (`src/lib/admin/newsletter.ts`,
`audiences`), mais chacun a son historique.

- L'envoi se fait par petits groupes. Il peut être arrêté puis repris, sans écrire deux fois à la même personne.
- Exposants : l'envoi part en un clic, avec 5 secondes pour annuler. Une inscription annulée n'est pas cochable, et une
  adresse inscrite plusieurs fois ne reçoit qu'un email. Pas de lien « Se désabonner » : ces messages concernent leur
  inscription.

Newsletter : le lien « Se désabonner » demande l'adresse publique du site : `AUTH_URL`, ou celle donnée par Vercel. Depuis un
ordinateur de développement, l'email propose à la place de répondre « désabonnement » ; il faut alors désinscrire
la personne à la main dans l'administration.

## Emails du formulaire de contact

Chaque envoi (page Contact et accueil) est d'abord enregistré, puis deux emails partent : une alerte à l'adresse
email des paramètres, et une confirmation au visiteur, dans sa langue (`src/lib/contact-notifications.ts`). Répondre à
l'alerte écrit directement au visiteur. Sans clé Resend, rien ne part et la demande reste visible dans l'administration.

La confirmation ne reprend jamais le texte libre du visiteur et se limite à 3 par adresse et par heure : le formulaire
ne peut pas servir à envoyer de la publicité à quelqu'un.

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` / `npm start` | Build et serveur de production |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Crée et applique une migration (développement) |
| `npm run db:deploy` | Applique les migrations (production) |
| `npm run db:seed` | Ajoute le contenu de départ manquant ; un contenu déjà en base n'est jamais modifié |
| `npm run db:studio` | Prisma Studio |
| `npm run admin:create` | Crée un compte admin ou change son mot de passe |
| `npm run admin:pin` | Affiche un code PIN de secours, si l'email de connexion n'arrive pas |

## Organisation

```
src/
  app/(site)/[locale]/   pages publiques, préfixées par la langue (/en/…) ; (pages)/ ajoute le menu et le pied de page
  app/(admin)/admin/     espace d'administration (français uniquement)
  app/api/               Auth.js
  components/            sections, mise en page, admin, composants ui
  lib/data/              liens, services et valeurs de départ (coordonnées, photos des pages)
  lib/actions/           actions serveur des formulaires
  lib/admin/             session admin (requireAdmin), mots de passe, code PIN
  instrumentation-client.ts  barre de chargement en haut de page (lib/route-progress.ts)
  proxy.ts               langue du site et protection de /admin
messages/                traductions FR / EN
prisma/                  schéma, migrations, import et création de compte
```

## Administration

- Pas d'inscription publique : les comptes se créent avec `npm run admin:create`.
- Connexion en deux étapes : mot de passe, puis code PIN à 6 chiffres envoyé à l'adresse du compte
  (`src/lib/admin/login.ts`). La session ne s'ouvre qu'avec les deux. Un code est valable 10 minutes et ne sert qu'une
  fois ; 5 codes faux bloquent le compte 15 minutes, compté en base. Chaque compte doit donc avoir une vraie adresse.
- Toute action serveur de l'administration doit commencer par `await requireAdmin()`
  (`src/lib/admin/auth.ts`) : le proxy ne fait qu'un contrôle rapide du cookie.
- Rôles : `ADMIN` (tout, y compris les comptes) et `EDITEUR` (contenus et boîte de réception).
- Inscriptions : une section par rubrique du formulaire de contact (exposant, partenaire, autre), décrites dans
  `src/lib/admin/registrations.ts`.
- Foires et tables : une table n'est donnée qu'à un exposant confirmé. La base refuse deux fois le même numéro dans une
  foire ; un exposant annulé ou changé de rubrique rend sa table.
- Exposants confirmés (page Foires et tables) : la liste réunit les inscriptions au statut « Confirmé ». Un clic ouvre la
  fiche, où l'on corrige ses informations, choisit sa foire (en cours ou à venir) et sa table, puis envoie l'email de
  confirmation avec le badge. L'email ne part jamais tout seul. Si la table ou l'adresse email change ensuite, la liste
  demande de le renvoyer. Changer de foire libère l'ancienne table et crée un nouveau badge.
- Badges : chaque table donnée a un code unique, imprimé en code QR. Il ouvre `/badge/<code>` quand l'adresse publique
  du site est connue (`AUTH_URL` ou Vercel), et contient sinon le code seul. Une table libérée annule son badge.
- Code d'accès (page Foires et tables) : partagé par les agents d'entrée, qui scannent avec la caméra normale de leur
  téléphone, sans compte admin. Valable 48 heures, un seul à la fois (`EntranceCode`). Saisi une fois, il laisse un
  cookie sur le téléphone, relu en base à chaque badge : un code arrêté ou remplacé ferme l'accès aussitôt. Un compte
  connecté est renvoyé vers `/admin/badges/<code>`.
- Entrée d'une foire : une arrivée par exposant et par jour (`FairArrival`), notée depuis la liste, la page du badge ou
  la caméra de l'admin. Le navigateur ne donne la caméra qu'en `https` (ou sur `localhost`), et `next.config.ts` ne l'autorise que
  sous `/admin`.

## Logos partenaires

Ils se gèrent dans l'administration, rubrique Partenaires. Chaque logo envoyé est préparé par
`src/lib/admin/logo.ts` (marges coupées, fond clair retiré, version pour le mode sombre), puis
enregistré sur Cloudinary dans `tadi-lewa/logos`.

## Déploiement

Prévu pour Vercel, avec Node 22 (`engines` dans `package.json`), la version utilisée en développement.

1. Dans Vercel, Settings > Environment Variables : ajouter les variables de `.env` pour Production et Preview. Le bouton
   d'import accepte le fichier `.env` entier. À la main, coller les valeurs sans guillemets.
   - Obligatoires, sinon la construction s'arrête (voir `next.config.ts`) : `DATABASE_URL`, `AUTH_SECRET`,
     `RESEND_API_KEY` et les trois variables Cloudinary.
   - `DIRECT_URL` sert seulement aux commandes Prisma, lancées depuis un ordinateur.
2. Une variable ajoutée ne compte qu'au déploiement suivant : relancer avec Deployments > Redeploy.
3. Après une nouvelle migration, lancer `npm run db:deploy` avant de publier le code qui l'utilise. `npm run db:seed`
   ne sert que pour une base neuve : il remplit ce qui manque, sans modifier l'existant.

Nom de domaine : dans Vercel, Settings > Domains, ajouter `tadilewagroup.com` et `www.tadilewagroup.com`, puis créer chez
Infomaniak les enregistrements affichés (A pour le domaine, CNAME pour `www`). Garder les serveurs DNS d'Infomaniak : ils
portent aussi la messagerie. Redéployer ensuite, pour que les liens des emails et des badges utilisent le domaine.

L'adresse publique vient de Vercel. Avec un autre hébergeur, définir aussi `AUTH_URL`.
