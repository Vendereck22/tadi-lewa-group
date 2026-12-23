"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import {
  getRouteProgress,
  holdRouteProgress,
  routeShown,
  subscribeRouteProgress,
  type RouteProgress as Progress,
} from "@/lib/route-progress";

/** Avance vite puis ralentit pendant l'attente ; à l'arrivée, se remplit depuis sa position puis s'efface */
function animateBar(bar: HTMLElement, progress: Progress) {
  if (progress === "idle") return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reached = new DOMMatrixReadOnly(getComputedStyle(bar).transform).a;
  const scales = (...values: number[]) => values.map((value) => `scaleX(${still ? 1 : value})`);
  bar.getAnimations().forEach((animation) => animation.cancel());

  if (progress === "loading") {
    bar.animate(
      { transform: scales(0, 0.9), opacity: [1, 1] },
      { duration: 10_000, easing: "cubic-bezier(0.1, 0.7, 0.1, 1)", fill: "forwards" },
    );
  } else {
    bar.animate({ transform: scales(reached, 1, 1), opacity: [1, 1, 0] }, { duration: 500, easing: "ease-out" });
  }
}

function Bar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const progress = useSyncExternalStore(subscribeRouteProgress, getRouteProgress, () => "idle" as const);
  const bar = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (bar.current) animateBar(bar.current, progress);
  }, [progress]);

  useEffect(() => {
    routeShown();
  }, [pathname, searchParams]);

  return (
    <div
      ref={bar}
      aria-hidden="true"
      data-progress={progress}
      className="pointer-events-none fixed inset-x-0 top-0 z-60 h-[3px] origin-left [transform:scaleX(0)] bg-brand opacity-0"
    />
  );
}

/** À placer après le contenu du layout : l'écran d'attente se signale ainsi avant la fin du changement de page */
export function RouteProgress() {
  // useSearchParams sort les pages statiques du rendu serveur, sauf dans un Suspense
  return (
    <Suspense>
      <Bar />
    </Suspense>
  );
}

export function RouteProgressHold() {
  useEffect(() => holdRouteProgress(), []);
  return null;
}
