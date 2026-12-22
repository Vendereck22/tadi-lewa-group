import { Briefcase, GraduationCap, MapPinned, type LucideIcon } from "lucide-react";
import type { PagePhotoKey } from "@/lib/data/page-photos";

// Page Voyages : textes traduits sous « travelPage » dans messages/*.json

/** Les trois formules ; `id` sert aussi d'ancre (#tourisme, #affaires, #etudes) */
export const travelOffers: { id: string; icon: LucideIcon; image: PagePhotoKey }[] = [
  { id: "tourisme", icon: MapPinned, image: "travelTourisme" },
  { id: "affaires", icon: Briefcase, image: "travelAffaires" },
  { id: "etudes", icon: GraduationCap, image: "travelEtudes" },
];

/** Atouts : « travelPage.why.items.<clé> » */
export const travelStrengths = ["tailored", "paperwork", "network", "support"];

/** Étapes : « travelPage.steps.items.<clé> » */
export const travelSteps = ["listen", "program", "formalities", "onSite"];
