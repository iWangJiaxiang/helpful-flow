import { useEffect, useState } from "react";
import { detectLanguage, type Language, languages, rememberLanguage } from "./language.js";

export function useLanguage(titles: Record<Language, string>) {
  const [language, setLanguage] = useState(() => detectLanguage());
  const locale = languages[language].tag;
  const title = titles[language];

  useEffect(() => {
    if (!document.getElementById("demo")) return;
    document.documentElement.lang = locale;
    document.title = title;
  }, [locale, title]);

  function switchLanguage(next: Language) {
    setLanguage(next);
    rememberLanguage(next);
    if (!document.getElementById("demo")) return;
    const url = new URL(location.href);
    url.searchParams.set("lang", next);
    try {
      history.replaceState(history.state, "", url);
    } catch {
      // Some browsers restrict updates to file: URLs. Keep the live editor intact.
    }
  }
  return { language, locale, switchLanguage };
}
