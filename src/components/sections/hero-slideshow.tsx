"use client";

import { Pause, Play } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { PagePhoto } from "@/components/shared/page-photo";
import type { PagePhoto as Photo } from "@/lib/data/page-photos";
import { cn } from "@/lib/utils";

/** Temps entre deux photos, glissement compris */
const DELAY = 4000;
/** Nouvel essai quand la photo suivante n'est pas encore chargée ou que l'onglet est caché */
const RETRY_DELAY = 500;
/** Glissement confié au navigateur (Web Animations) : il reste fluide même si la page travaille */
const SLIDE: KeyframeAnimationOptions = { duration: 900, easing: "cubic-bezier(0.65, 0, 0.35, 1)" };

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(listener: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

/** Photos de fond du hero, qui défilent toutes seules, et leurs commandes */
export function HeroSlideshow({ photos }: { photos: Photo[] }) {
  const t = useTranslations("hero.slideshow");
  const track = useRef<HTMLDivElement>(null);
  const [{ selected, previous }, setSlide] = useState({ selected: 0, previous: 0 });
  // Seule la première photo part avec la page ; chacune des autres est demandée un tour à l'avance
  const [lastRequested, setLastRequested] = useState(0);
  const [choice, setChoice] = useState<boolean>();
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
  const playing = choice ?? !reducedMotion;
  const next = (selected + 1) % photos.length;

  const request = (index: number) => setLastRequested((last) => Math.max(last, index));

  function show(index: number) {
    if (index === selected) return;
    setSlide({ selected: index, previous: selected });
    request(index + 1);
  }

  useEffect(() => {
    const timer = setTimeout(() => request(1), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Relancé à chaque photo : celle choisie à la main reste affichée aussi longtemps que les autres
  useEffect(() => {
    if (!playing) return;
    let active = true;
    let timer = setTimeout(advance, DELAY);

    async function advance() {
      const image = track.current?.children[next]?.querySelector("img");
      if (document.hidden || !image?.complete) {
        timer = setTimeout(advance, RETRY_DELAY);
        return;
      }
      await image.decode().catch(() => {});
      if (!active) return;
      setSlide({ selected: next, previous: selected });
      request(next + 1);
    }

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [playing, selected, next]);

  // Au repos, seule la photo choisie est dans le cadre : l'animation y amène la nouvelle et pousse l'ancienne
  useLayoutEffect(() => {
    if (selected === previous || reducedMotion || !track.current) return;
    const { children } = track.current;
    const forward = selected === (previous + 1) % children.length || selected > previous;
    const [from, to] = forward ? ["100%", "-100%"] : ["-100%", "100%"];
    const animations = [
      children[selected].animate({ translate: [from, "0%"] }, SLIDE),
      children[previous].animate({ translate: ["0%", to] }, SLIDE),
    ];
    return () => animations.forEach((animation) => animation.cancel());
  }, [selected, previous, reducedMotion]);

  return (
    <>
      <div ref={track} className="absolute inset-0 -z-20 overflow-hidden">
        {photos.map((photo, index) => (
          <div
            key={index}
            aria-hidden={index !== selected}
            className={cn("absolute inset-0", index !== selected && "translate-x-full")}
          >
            {index <= lastRequested && (
              <PagePhoto
                photo={photo}
                sizes="100vw"
                {...(index === 0 ? { preload: true } : { loading: "eager", fetchPriority: "low" })}
              />
            )}
          </div>
        ))}
      </div>

      <div className="container-site pointer-events-none absolute inset-x-0 bottom-18 flex md:bottom-22 md:justify-end">
        <div
          role="group"
          aria-label={t("label")}
          onPointerEnter={() => request(photos.length)}
          className="pointer-events-auto flex items-center rounded-full bg-brand-deep/60 pr-2 backdrop-blur"
        >
          <button
            type="button"
            onClick={() => setChoice(!playing)}
            aria-label={t(playing ? "pause" : "play")}
            className="flex size-9 items-center justify-center rounded-full outline-none hover:bg-white/10 focus-visible:ring-3 focus-visible:ring-white/60"
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
          {photos.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => show(index)}
              aria-label={t("show", { number: index + 1 })}
              aria-current={index === selected}
              className="group/dot flex h-9 min-w-6 items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-white/60"
            >
              <span
                className={cn(
                  "h-1.5 rounded-full transition-[width,background-color] duration-500",
                  index === selected ? "w-6 bg-white" : "w-1.5 bg-white/50 group-hover/dot:bg-white/80",
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
