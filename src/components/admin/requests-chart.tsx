"use client";

import { BarChart3, Table2 } from "lucide-react";
import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { plural, type MonthlyRequests } from "@/lib/admin/activity";
import { cn } from "@/lib/utils";

type Range = "6" | "12";
type View = "chart" | "table";

const tabClass = "dark:data-[state=active]:border-transparent";

const monthShort = new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" });
const monthLong = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
const toDate = (month: string) => new Date(`${month}-01T00:00:00Z`);
const number = (value: number) => value.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

/** Pas de graduation entier et « rond » (1, 2, 5, 10, 20, 25, 50…) pour environ 4 intervalles */
function niceStep(max: number) {
  const raw = Math.max(1, max / 4);
  const power = 10 ** Math.floor(Math.log10(raw));
  const factors = power === 1 ? [1, 2, 5, 10] : [1, 2, 2.5, 5, 10];
  return (factors.find((factor) => factor * power >= raw) ?? 10) * power;
}

export function RequestsChart({ data }: { data: MonthlyRequests[] }) {
  const [range, setRange] = useState<Range>("6");
  const [view, setView] = useState<View>("chart");

  const rows = data.slice(-Number(range)).map((row) => ({ ...row, total: row.messages + row.appointments }));
  const step = niceStep(Math.max(...rows.map((row) => row.total)));
  const ticks = Array.from({ length: 5 }, (_, index) => index * step);
  const top = ticks[ticks.length - 1];
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  const lastIndex = rows.length - 1;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Total sur {range} mois</p>
          <p className="font-heading text-3xl font-extrabold tabular-nums">
            {number(total)} <span className="text-base font-semibold text-muted-foreground">{total > 1 ? "demandes" : "demande"}</span>
          </p>
          <p className="text-sm text-muted-foreground">
            Soit {number(total / rows.length)} en moyenne par mois
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Tabs value={range} onValueChange={(value) => setRange(value as Range)}>
            <TabsList aria-label="Période">
              <TabsTrigger className={tabClass} value="6">6 mois</TabsTrigger>
              <TabsTrigger className={tabClass} value="12">12 mois</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs value={view} onValueChange={(value) => setView(value as View)}>
            <TabsList aria-label="Affichage">
              <TabsTrigger className={tabClass} value="chart" aria-label="Graphique">
                <BarChart3 />
              </TabsTrigger>
              <TabsTrigger className={tabClass} value="table" aria-label="Tableau">
                <Table2 />
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {view === "chart" ? (
        <div className="flex gap-3 pt-3" role="group" aria-label={`Demandes reçues par mois sur ${range} mois`}>
          <div aria-hidden="true" className="relative h-64 w-8 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
            {ticks.map((tick) => (
              <span key={tick} className="absolute right-0 -translate-y-1/2" style={{ bottom: `${(tick / top) * 100}%` }}>
                {number(tick)}
              </span>
            ))}
          </div>

          <div className="min-w-0 flex-1">
            <div className="group/chart relative h-64">
              {ticks.map((tick) => (
                <span
                  key={tick}
                  aria-hidden="true"
                  className={cn("absolute inset-x-0 h-px", tick === 0 ? "bg-border" : "bg-border/60")}
                  style={{ bottom: `${(tick / top) * 100}%` }}
                />
              ))}

              {total === 0 && (
                <p className="absolute inset-x-0 top-1/4 flex h-1/4 items-center justify-center text-center text-sm text-muted-foreground">
                  Aucune demande sur cette période.
                </p>
              )}

              <div className="relative flex h-full items-end">
                {rows.map((row, index) => {
                  const height = (row.total / top) * 100;
                  const isLast = index === lastIndex;
                  return (
                    // Toute la colonne sert de zone de survol (plus large que la barre)
                    <div
                      key={row.month}
                      tabIndex={0}
                      aria-label={`${monthLong.format(toDate(row.month))} : ${plural(row.total, "demande")} (${plural(row.messages, "message")}, ${plural(row.appointments, "inscription")})`}
                      className="group/col relative flex h-full flex-1 items-end justify-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <div
                        className="w-full max-w-10 origin-bottom rounded-t-[4px] bg-brand transition-opacity motion-safe:animate-bar-grow group-hover/chart:opacity-40 group-hover/col:!opacity-100 group-focus-within/chart:opacity-40 group-focus/col:!opacity-100"
                        style={{ height: `${height}%`, animationDelay: `${index * 40}ms` }}
                      />

                      {isLast && (
                        <span
                          aria-hidden="true"
                          className="absolute left-1/2 -translate-x-1/2 text-xs font-semibold tabular-nums transition-opacity group-hover/chart:opacity-0 group-focus-within/chart:opacity-0"
                          style={{ bottom: `calc(${height}% + 6px)` }}
                        >
                          {row.total}
                        </span>
                      )}

                      <div
                        role="tooltip"
                        className={cn(
                          "pointer-events-none absolute z-10 w-max rounded-xl bg-popover px-3 py-2 text-sm text-popover-foreground opacity-0 shadow-lg transition-opacity group-hover/col:opacity-100 group-focus/col:opacity-100",
                          index < 2 ? "left-0" : index > lastIndex - 2 ? "right-0" : "left-1/2 -translate-x-1/2",
                        )}
                        style={{ bottom: `calc(${Math.min(height, 70)}% + 10px)` }}
                      >
                        <p className="font-semibold capitalize">{monthLong.format(toDate(row.month))}</p>
                        <p className="mt-1 flex items-center gap-2">
                          <span aria-hidden="true" className="size-2.5 rounded-sm bg-brand" />
                          <span className="font-semibold tabular-nums">{plural(row.total, "demande")}</span>
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                          {plural(row.messages, "message")} · {plural(row.appointments, "inscription")}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div aria-hidden="true" className="mt-2 flex">
              {rows.map((row, index) => (
                <span
                  key={row.month}
                  className={cn(
                    "flex-1 text-center text-xs text-muted-foreground capitalize",
                    index === lastIndex && "font-semibold text-foreground",
                  )}
                >
                  {monthShort.format(toDate(row.month)).replace(".", "")}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl">
          <table className="w-full text-sm">
            <caption className="sr-only">Demandes reçues par mois sur {range} mois</caption>
            <thead className="bg-muted/60 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <tr>
                <th scope="col" className="px-4 py-2.5">Mois</th>
                <th scope="col" className="px-4 py-2.5 text-right">Messages</th>
                <th scope="col" className="px-4 py-2.5 text-right">Inscriptions</th>
                <th scope="col" className="px-4 py-2.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {[...rows].reverse().map((row) => (
                <tr key={row.month} className="even:bg-muted/60">
                  <th scope="row" className="px-4 py-2.5 text-left font-medium capitalize">{monthLong.format(toDate(row.month))}</th>
                  <td className="px-4 py-2.5 text-right">{row.messages}</td>
                  <td className="px-4 py-2.5 text-right">{row.appointments}</td>
                  <td className="px-4 py-2.5 text-right font-semibold">{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
