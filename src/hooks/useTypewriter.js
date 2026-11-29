import { useEffect, useState } from "react";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Types `text` out one character at a time; shows it instantly for reduced-motion users.
 * Always starts at 0 so the pre-rendered HTML and the first client render match (hydration).
 */
export function useTypewriter(text, { speed = 70, delay = 400 } = {}) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (count >= text.length) return undefined;
    const instant = prefersReducedMotion();
    const id = setTimeout(
      () => setCount((c) => (instant ? text.length : c + 1)),
      instant ? 0 : count === 0 ? delay : speed,
    );
    return () => clearTimeout(id);
  }, [count, text, speed, delay]);

  return { typed: text.slice(0, count), done: count >= text.length };
}
