import { finishRouteProgress, startRouteProgress } from "@/lib/route-progress";

// Appelé par Next à chaque changement de page : lien, bouton, retour arrière, changement de langue
export function onRouterTransitionStart(url: string) {
  startRouteProgress(url);
}

// Page restaurée telle quelle par le navigateur après un retour arrière : la barre y était restée en route
window.addEventListener("pageshow", (event) => {
  if (event.persisted) finishRouteProgress();
});
