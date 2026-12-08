"use client";

import { createContext, useContext, useEffect, useState } from "react";

// Four looks: "campus" (e-learning blue and green), "scholar" (colourful, high contrast, the default), "light" and "dark".
export const THEMES = ["scholar", "campus", "light", "dark"];
const ThemeContext = createContext({ theme: "scholar", setTheme: () => {} });

// The inline script in layout.js sets the class before paint, so there is no flash.
export const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(['scholar','campus','light','dark'].indexOf(t)<0)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'scholar';var c=document.documentElement.classList;c.remove('dark','scholar','campus');if(t!=='light')c.add(t);}catch(e){}})();`;

const current = () => ["dark", "scholar", "campus"].find((c) => document.documentElement.classList.contains(c)) || "light";

export function ThemeProvider({ children }) {
  const [theme, setState] = useState("scholar");
  useEffect(() => setState(current()), []);
  function setTheme(next) {
    if (!THEMES.includes(next) || next === theme) return;
    const apply = () => {
      const c = document.documentElement.classList;
      c.remove("dark", "scholar", "campus");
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
