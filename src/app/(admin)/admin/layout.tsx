import type { Metadata } from "next";
import { RouteProgress } from "@/components/shared/route-progress";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { inter, montserrat } from "@/app/fonts";
import "../../globals.css";

// Layout racine distinct du site : pas de next-intl, interface en français, jamais indexé.
export const metadata: Metadata = {
  title: { default: "Administration", template: "%s · Admin TADI LEWA" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="fr" className={`${inter.variable} ${montserrat.variable}`} suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster position="top-center" richColors />
          <RouteProgress />
        </ThemeProvider>
      </body>
    </html>
  );
}
