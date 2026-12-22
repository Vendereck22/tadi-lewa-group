import NextAuth from "next-auth";
import createMiddleware from "next-intl/middleware";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import { routing } from "@/i18n/routing";

// /admin : simple contrôle du cookie, la vérification qui fait foi est requireAdmin().
// Reste du site : détection de la langue et préfixe /en.
const { auth } = NextAuth(authConfig);
const intlProxy = createMiddleware(routing);

export default auth((request) => {
  const { pathname, search } = request.nextUrl;
  // Page ouverte par le code QR d'un badge : hors des langues du site, elle vérifie elle-même le code d'accès
  if (pathname.startsWith("/badge/")) return NextResponse.next();

  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  if (!isAdmin) return intlProxy(request);

  if (!request.auth && pathname !== "/admin/login") {
    const loginUrl = new URL("/admin/login", request.nextUrl);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
});

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
