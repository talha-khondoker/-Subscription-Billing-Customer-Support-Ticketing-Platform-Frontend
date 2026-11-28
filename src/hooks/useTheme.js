import { useEffect } from "react";

// Minimal clean light B2B SaaS theme initializer (keeps legacy imports working)
export function initTheme() {
  document.documentElement.setAttribute("data-theme", "light");
}

export function toggleTheme() {
  initTheme();
}

export function useTheme() {
  useEffect(() => {
    initTheme();
  }, []);
  return { theme: "light", toggleTheme };
}
