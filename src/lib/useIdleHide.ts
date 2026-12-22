import { useEffect, useRef, useState } from "react";

const IDLE_MS = 30_000;

/** Masque l'interface après 30 s sans mouvement ; `wake` la réaffiche. */
export function useIdleHide(enabled: boolean) {
  const [visible, setVisible] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!enabled) return;
    timerRef.current = setTimeout(() => setVisible(false), IDLE_MS);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [enabled]);

  function wake() {
    if (!enabled) return;
    setVisible(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setVisible(false), IDLE_MS);
  }

  return { visible, wake };
}
