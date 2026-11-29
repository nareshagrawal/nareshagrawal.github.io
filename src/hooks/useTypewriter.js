import { useEffect, useState } from "react";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Types `text` out one character at a time. Shows it instantly for reduced-motion users. */
export function useTypewriter(text, { speed = 70, delay = 400 } = {}) {
  const [count, setCount] = useState(() => (prefersReducedMotion() ? text.length : 0));

  useEffect(() => {
    if (count >= text.length) return undefined;
    const id = setTimeout(() => setCount((c) => c + 1), count === 0 ? delay : speed);
    return () => clearTimeout(id);
  }, [count, text, speed, delay]);

  return { typed: text.slice(0, count), done: count >= text.length };
}
