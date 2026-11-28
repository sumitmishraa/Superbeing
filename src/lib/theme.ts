/** The three site looks (tokens live in globals.css under :root[data-theme]). */

export type ThemeId = "blue" | "warm" | "night";

export const THEMES: { id: ThemeId; name: string; page: string; ink: string; buy: string }[] = [
  { id: "blue", name: "Clinical Blue", page: "#f5f8fd", ink: "#032859", buy: "#8c4a32" },
  { id: "warm", name: "Beadlet Warm", page: "#f7f1e6", ink: "#2a1a12", buy: "#032859" },
  { id: "night", name: "Midnight Lab", page: "#06142b", ink: "#5e9ff2", buy: "#b85a36" },
];

export const THEME_KEY = "sb-theme";

const ids = THEMES.map((t) => t.id);
export const DEFAULT_THEME: ThemeId = (ids as string[]).includes(process.env.NEXT_PUBLIC_DEFAULT_THEME ?? "")
  ? (process.env.NEXT_PUBLIC_DEFAULT_THEME as ThemeId)
  : "blue";

/**
 * Runs in <head> before first paint, so the page never flashes the wrong theme.
 * Order: ?theme= in the URL (also saved), then the saved choice, then the site default.
 */
export const THEME_SCRIPT = `(function(){var d=document.documentElement,ok=${JSON.stringify(ids)},k=${JSON.stringify(THEME_KEY)},t=null;try{var q=new URLSearchParams(location.search).get("theme");if(ok.indexOf(q)>-1){t=q;localStorage.setItem(k,q)}else{t=localStorage.getItem(k)}}catch(e){}if(ok.indexOf(t)<0)t=${JSON.stringify(DEFAULT_THEME)};d.setAttribute("data-theme",t);var m=${JSON.stringify(Object.fromEntries(THEMES.map((t) => [t.id, t.page])))};var c=document.querySelector('meta[name="theme-color"]');if(c)c.setAttribute("content",m[t])})();`;
