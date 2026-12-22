import { flushSync } from "react-dom";

let running: ViewTransition | null = null;

/**
 * Change d'onglet en View Transition : le contenu glisse dans le sens donné, les
 * éléments marqués `data-tab-view` restent en place (voir index.css).
 *
 * API native plutôt que PageView : celui-ci ne capture que ce qui change, et
 * l'en-tête resterait caché sous les captures le temps de l'animation.
 */
export function switchTab(direction: "next" | "previous", update: () => void): void {
  if (
    !document.startViewTransition ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return update();

  const root = document.documentElement;
  root.dataset.tabTransition = direction;
  const transition = document.startViewTransition(() => flushSync(update));
  running = transition;
  // Rejetée quand la fenêtre est masquée : l'onglet change alors sans animation.
  transition.ready.catch(() => {});
  void transition.finished.finally(() => {
    // Un second clic a pu relancer une transition entre-temps.
    if (running === transition) delete root.dataset.tabTransition;
  });
}
