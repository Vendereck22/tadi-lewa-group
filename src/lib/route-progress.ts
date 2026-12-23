// Barre de chargement entre deux pages. L'état vit hors de React : un changement de page est une transition,
// qui retarderait l'affichage de la barre jusqu'à l'arrivée de la page.
export type RouteProgress = "idle" | "loading" | "done";

/** Une page qui ne change pas d'adresse (redirection vers la page déjà ouverte) ne doit pas bloquer la barre */
const maxDuration = 20_000;

const listeners = new Set<() => void>();
let progress: RouteProgress = "idle";
let shownUrl = "";
let waitingScreens = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

function update(next: RouteProgress) {
  progress = next;
  listeners.forEach((listener) => listener());
}

function start() {
  clearTimeout(timer);
  timer = setTimeout(finishRouteProgress, maxDuration);
  if (progress !== "loading") update("loading");
}

export function finishRouteProgress() {
  clearTimeout(timer);
  if (progress === "loading") update("done");
}

export const getRouteProgress = () => progress;

export function subscribeRouteProgress(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Au clic. Une ancre ou un lien vers la page déjà affichée ne charge rien. */
export function startRouteProgress(url: string) {
  const { pathname, search } = new URL(url, window.location.href);
  if (pathname + search === shownUrl) finishRouteProgress();
  else start();
}

/** À l'affichage d'une page, ou de son écran d'attente : dans ce cas la barre continue */
export function routeShown() {
  shownUrl = window.location.pathname + window.location.search;
  if (waitingScreens === 0) finishRouteProgress();
}

/** Tant qu'un écran d'attente (loading.tsx) est affiché. Renvoie la fonction de fin. */
export function holdRouteProgress() {
  waitingScreens += 1;
  start();
  return () => {
    waitingScreens -= 1;
    if (waitingScreens === 0) finishRouteProgress();
  };
}
