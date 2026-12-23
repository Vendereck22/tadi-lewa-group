import { RouteProgressHold } from "@/components/shared/route-progress";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function Shape({ className }: { className: string }) {
  return <Skeleton className={cn("bg-brand/10 dark:bg-brand/15", className)} />;
}

/** Écran d'attente des pages de l'admin : un en-tête et une liste, aux dimensions des vrais */
export function AdminLoading() {
  return (
    <div role="status">
      <RouteProgressHold />
      <span className="sr-only">Chargement de la page…</span>
      <div aria-hidden="true">
        <div className="flex gap-4 sm:gap-5">
          <Shape className="hidden size-14 shrink-0 rounded-2xl sm:mt-6 sm:block" />
          <div className="min-w-0 flex-1">
            <Shape className="h-3.5 w-24" />
            <Shape className="mt-3 h-8 w-56 max-w-full sm:h-9 sm:w-72" />
            <Shape className="mt-3 h-5 w-96 max-w-full" />
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-7 rounded-2xl bg-card p-6 shadow-card sm:p-7 dark:bg-secondary/60">
          {["w-48", "w-64", "w-40", "w-56", "w-44", "w-60"].map((width) => (
            <div key={width} className="flex items-center gap-4">
              <Shape className="size-10 shrink-0 rounded-xl" />
              <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                <Shape className={cn("h-4 max-w-full", width)} />
                <Shape className="h-3 w-32 max-w-full" />
              </div>
              <Shape className="h-8 w-20 shrink-0 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
