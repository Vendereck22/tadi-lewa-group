import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { fairsPath } from "@/lib/admin/fairs";

export function FairNotFound() {
  return (
    <Empty className="rounded-2xl bg-card shadow-card dark:bg-secondary/60">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CalendarDays />
        </EmptyMedia>
        <EmptyTitle>Foire introuvable</EmptyTitle>
        <EmptyDescription>Elle a peut-être été supprimée.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild variant="secondary">
          <Link href={fairsPath}>Retour aux foires</Link>
        </Button>
      </EmptyContent>
    </Empty>
  );
}
