"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

// next-themes injecte un <script> qui applique le thème avant l'hydratation. Recréé côté
// client (changement de langue), React 19 le signale comme non exécuté : on lui donne
// un type inerte. Le thème est déjà appliqué à ce moment-là.
const scriptProps = {
  type: typeof window === "undefined" ? "text/javascript" : "text/plain",
} as const;

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider scriptProps={scriptProps} {...props}>
      {children}
    </NextThemesProvider>
  );
}
