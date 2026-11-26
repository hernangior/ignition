import { useEffect, useRef, useState } from "react";

export function useTheme() {
  const [theme, setTheme] = useState<"light" | "dark">(() => window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const overridden = useRef(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const change = (event: MediaQueryListEvent) => { if (!overridden.current) setTheme(event.matches ? "dark" : "light"); };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    overridden.current = true;
    document.documentElement.dataset.theme = next;
    setTheme(next);
  }

  return { theme, toggleTheme };
}
