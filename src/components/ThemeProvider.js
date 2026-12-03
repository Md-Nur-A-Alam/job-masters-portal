"use client";

import { createContext, useContext, useEffect, useState } from "react";

// Three looks: "scholar" (colourful, high contrast, the default), "light" and "dark".
export const THEMES = ["scholar", "light", "dark"];
const ThemeContext = createContext({ theme: "scholar", setTheme: () => {} });

// The inline script in layout.js sets the class before paint, so there is no flash.
export const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(['scholar','light','dark'].indexOf(t)<0)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'scholar';var c=document.documentElement.classList;c.remove('dark','scholar');if(t!=='light')c.add(t);}catch(e){}})();`;

const current = () => (document.documentElement.classList.contains("dark") ? "dark" : document.documentElement.classList.contains("scholar") ? "scholar" : "light");

export function ThemeProvider({ children }) {
  const [theme, setState] = useState("scholar");
  useEffect(() => setState(current()), []);
  function setTheme(next) {
    if (!THEMES.includes(next) || next === theme) return;
    const apply = () => {
      const c = document.documentElement.classList;
      c.remove("dark", "scholar");
      if (next !== "light") c.add(next);
      setState(next);
      localStorage.setItem("theme", next);
    };
    // Smooth cross-fade where the View Transitions API exists.
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(apply);
    else apply();
  }
  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
