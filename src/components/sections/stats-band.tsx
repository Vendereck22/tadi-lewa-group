import { getLocale, getTranslations } from "next-intl/server";
import { CountUp } from "@/components/shared/count-up";
import { getStats } from "@/lib/stats";
import { cn } from "@/lib/utils";

/** Colonnes sur grand écran : 5 ou 6 chiffres passent sur deux lignes de 3 */
const columnsFor = (count: number) => (count <= 4 ? count : count <= 6 ? 3 : 4);

/** Même taille pour tous les nombres, choisie pour que le plus long tienne dans sa colonne */
function sizeFor(largest: number) {
  if (largest < 1_000) return "text-5xl md:text-6xl";
  if (largest < 10_000) return "text-[2.5rem] md:text-6xl";
  return "text-2xl md:text-4xl xl:text-5xl";
}

export async function StatsBand() {
  const t = await getTranslations("statsSection");
  const stats = await getStats(await getLocale());
  if (stats.length === 0) return null;
  const size = sizeFor(Math.max(...stats.map((stat) => stat.value)));

  return (
    <section aria-label={t("label")} className="container-site pb-16 md:pb-24">
      <dl
        style={{ "--columns": columnsFor(stats.length) } as React.CSSProperties}
        className="flex flex-wrap justify-center gap-x-6 gap-y-10 rounded-[30px] bg-primary px-6 py-12 text-primary-foreground md:px-12 md:py-16"
      >
        {stats.map((stat, index) => (
          <div
            key={stat.id}
            className="flex w-[calc((100%-1.5rem)/2)] flex-col items-center text-center only:w-full lg:w-[calc((100%-(var(--columns)-1)*1.5rem)/var(--columns))]"
          >
            <dt className="max-w-full text-xs font-bold tracking-[0.08em] text-balance break-words text-primary-foreground/75 uppercase md:text-sm">
              <span aria-hidden="true" className="mr-2 inline-block size-2 rounded-full bg-[#f7d618] align-middle" />
              {stat.label}
            </dt>
            <dd
              className={cn("mt-3 font-heading font-extrabold tracking-tight whitespace-nowrap", size, "leading-none")}
            >
              <CountUp value={stat.value} delay={index * 150} />
              {stat.suffix && <span className="ml-1 align-top text-[0.6em]">{stat.suffix}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
