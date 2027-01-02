export type Theme = "light" | "dark";

const KEY = "smart:theme";

/**
 * Runs in <head> before anything is drawn, so the page never flashes in the
 * wrong theme. Follows the phone until someone picks the other theme.
 */
export const themeScript = `(() => {
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const apply = () => {
    const theme = localStorage.getItem("${KEY}") ?? (dark.matches ? "dark" : "light");
    document.documentElement.dataset.theme = theme;
    dispatchEvent(new Event("themechange"));
  };
  apply();
  dark.addEventListener("change", apply);
  addEventListener("storage", apply);
})()`;

export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function onThemeChange(notify: () => void): () => void {
  window.addEventListener("themechange", notify);
  return () => window.removeEventListener("themechange", notify);
}

export function setTheme(theme: Theme) {
  const system = matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
  // Picking what the phone already uses goes back to following the phone.
  if (theme === system) localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, theme);
  document.documentElement.dataset.theme = theme;
  window.dispatchEvent(new Event("themechange"));
}
