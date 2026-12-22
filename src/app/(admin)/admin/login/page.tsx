import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminModeToggle } from "@/components/admin/admin-mode-toggle";
import { LoginForm } from "@/components/admin/login-form";
import { getAdminUser } from "@/lib/admin/auth";
import { getPagePhotos } from "@/lib/page-photos";

export const metadata: Metadata = { title: "Connexion" };

export default async function AdminLoginPage({ searchParams }: PageProps<"/admin/login">) {
  if (await getAdminUser()) redirect("/admin");
  const [{ callbackUrl }, { hero }] = await Promise.all([searchParams, getPagePhotos("fr")]);

  return (
    <main className="grid min-h-svh lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-brand-deep lg:block">
        <Image
          src={hero.src}
          alt=""
          fill
          preload
          sizes="50vw"
          quality={90}
          style={{ objectPosition: hero.position }}
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-deep via-brand-deep/70 to-brand-deep/30" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Image src="/logo/logo-white.png" alt="TADI LEWA GROUP" width={900} height={620} className="h-auto w-40" />
          <div className="max-w-md">
            <p className="text-sm font-semibold tracking-widest text-brand-deep-foreground/80 uppercase">
              Espace d&apos;administration
            </p>
            <h2 className="mt-3 text-3xl font-bold leading-tight">
              Gérez les contenus du site TADI LEWA GROUP.
            </h2>
            <p className="mt-4 text-brand-deep-foreground/90">
              Actualités, galeries, partenaires et demandes de contact, au même endroit.
            </p>
          </div>
        </div>
      </aside>

      <section className="flex flex-col px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Retour au site
          </Link>
          <AdminModeToggle />
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <div className="mb-8 lg:hidden">
            <Image src="/logo/logo-horizontal.png" alt="TADI LEWA GROUP" width={642} height={192} className="h-12 w-auto dark:hidden" />
            <Image src="/logo/logo-horizontal-white.png" alt="TADI LEWA GROUP" width={642} height={192} className="hidden h-12 w-auto dark:block" />
          </div>
          <h1 className="text-3xl font-bold">Connexion</h1>
          <p className="mt-2 mb-8 text-muted-foreground">
            Connectez-vous pour accéder au tableau de bord.
          </p>
          <LoginForm callbackUrl={typeof callbackUrl === "string" ? callbackUrl : undefined} />
        </div>
      </section>
    </main>
  );
}
