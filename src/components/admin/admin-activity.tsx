import { BriefcaseBusiness, ClipboardList, Mail, Newspaper, Store, Users, type LucideIcon } from "lucide-react";
import type { ActivityKind } from "@/lib/admin/activity";

export const activityKinds: Record<ActivityKind, { label: string; icon: LucideIcon }> = {
  message: { label: "Message", icon: Mail },
  exposant: { label: "Exposant", icon: Store },
  partenaire: { label: "Partenaire", icon: BriefcaseBusiness },
  autre: { label: "Autre inscription", icon: ClipboardList },
  newsletter: { label: "Newsletter", icon: Users },
  actualite: { label: "Actualité", icon: Newspaper },
};
