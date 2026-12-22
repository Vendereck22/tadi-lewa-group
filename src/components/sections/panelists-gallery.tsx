"use client";

import { Mic } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { PhotoViewer, type ViewerPhoto } from "@/components/shared/photo-viewer";
import { SectionHeader } from "@/components/shared/section-header";
import type { GalleryPhoto } from "@/lib/data/galleries";

export function PanelistsGallery({ photos }: { photos: GalleryPhoto[] }) {
  const t = useTranslations("panelists");
  const [viewer, setViewer] = useState<number | null>(null);

  if (photos.length === 0) return null;

  const panelists: ViewerPhoto[] = photos.map((item) => ({
    ...item,
    alt: item.alt || t("defaultName"),
    title: item.title || t("defaultName"),
    subtitle: item.subtitle || t("event"),
  }));

  return (
    <section
      id="intervenants"
      aria-labelledby="panelistes-titre"
      className="scroll-mt-20 bg-muted py-16 md:py-24"
    >
      <div className="container-site">
        <SectionHeader
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description")}
          align="center"
          titleId="panelistes-titre"
        />

        <ul className="mt-10 flex flex-wrap justify-center gap-3 md:mt-14 md:gap-5">
          {panelists.map((item, index) => (
            <li
              key={photos[index].id}
              className="w-[calc((100%-0.75rem)/2)] sm:w-[calc((100%-1.5rem)/3)] md:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)]"
            >
              <button
                type="button"
                onClick={() => setViewer(index)}
                className="group relative block aspect-[4/5] w-full overflow-hidden text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="(min-width: 1024px) 290px, (min-width: 640px) 33vw, 50vw"
                  style={{ objectPosition: photos[index].position }}
                  className="object-cover transition duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/5 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex items-end gap-2.5 p-3.5 text-white md:p-5">
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-brand text-brand-foreground md:size-9"
                  >
                    <Mic className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-heading text-sm font-bold md:text-base">
                      {item.title}
                    </span>
                    <span className="block text-xs leading-snug text-white/75">
                      {item.subtitle}
                    </span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <PhotoViewer
        photos={panelists}
        index={viewer}
        onIndexChange={setViewer}
        onClose={() => setViewer(null)}
      />
    </section>
  );
}
