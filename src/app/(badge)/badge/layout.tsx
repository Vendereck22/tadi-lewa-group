import type { Metadata } from "next";
import Image from "next/image";
import { inter, montserrat } from "@/app/fonts";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import "../../globals.css";

// Layout racine à part : une page d'agent, sans menu ni pied de page, en français et jamais indexée.
export const metadata: Metadata = {
  title: "Badge · TADI LEWA GROUP",
  robots: { index: false, follow: false },
};

export default function BadgeRootLayout({ children }: LayoutProps<"/badge">) {
  return (
    <html lang="fr" className={`${inter.variable} ${montserrat.variable}`} suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <main className="mx-auto flex min-h-svh w-full max-w-md flex-col gap-6 px-4 py-6 sm:py-10">
            <Image src="/logo/logo-horizontal.png" alt="TADI LEWA GROUP" width={642} height={192} className="mx-auto h-11 w-auto dark:hidden" />
            <Image src="/logo/logo-horizontal-white.png" alt="TADI LEWA GROUP" width={642} height={192} className="mx-auto hidden h-11 w-auto dark:block" />
            {children}
          </main>
          <Toaster position="top-center" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
