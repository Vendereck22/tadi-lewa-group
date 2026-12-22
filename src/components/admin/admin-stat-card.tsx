import type { LucideIcon } from "lucide-react";

type Props = {
  label: string;
  value: number;
  icon: LucideIcon;
  /** Précision sous le chiffre : « 48 » mis en avant, puis « en novembre » */
  detail: { value: number; text: string };
};

export function AdminStatCard({ label, value, icon: Icon, detail }: Props) {
  return (
    <div className="rounded-2xl bg-card p-6 shadow-card dark:bg-secondary/60">
      <div className="flex items-start justify-between gap-4">
        <p className="pt-2 text-sm font-semibold tracking-wide text-muted-foreground uppercase">{label}</p>
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-brand dark:bg-brand/15">
          <Icon aria-hidden="true" className="size-5" />
        </span>
      </div>
      <p className="mt-3 font-heading text-4xl font-extrabold tabular-nums">{value.toLocaleString("fr-FR")}</p>
      <p className="mt-3 text-sm font-semibold text-muted-foreground">
        <span className="text-foreground">{detail.value.toLocaleString("fr-FR")}</span> {detail.text}
      </p>
    </div>
  );
}
