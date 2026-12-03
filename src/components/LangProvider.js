"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { translate } from "@/lib/i18n";

const LangContext = createContext({ lang: "en", setLang: () => {}, t: (k) => k, pick: (en) => en });

export function LangProvider({ children }) {
  const [lang, setLangState] = useState("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("lang");
    if (saved === "bn" || saved === "en") setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function setLang(next) {
    setLangState(next);
    window.localStorage.setItem("lang", next);
  }

  const value = {
    lang,
    setLang,
    t: (key) => translate(key, lang),
    pick: (en, bn) => (lang === "bn" && bn ? bn : en),
  };
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}

// Renders one UI label; usable from server components.
export function T({ k }) {
  const { t } = useLang();
  return t(k);
}
