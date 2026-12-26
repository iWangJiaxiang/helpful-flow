import languages from "./languages.json";

export type Language = keyof typeof languages;
export { languages };

const preference = "helpful-flow-language";

export function matchLanguage(value: string | null | undefined): Language | undefined {
  if (!value) return;
  const normalized = value.trim().toLowerCase().replaceAll("_", "-");
  const available = Object.keys(languages) as Language[];
  return (
    available.find((code) => code.toLowerCase() === normalized) ??
    available.find((code) => code.toLowerCase() === normalized.split("-")[0])
  );
}

export function detectLanguage(route?: Language): Language {
  if (typeof window === "undefined") return "en";
  const requested = new URLSearchParams(location.search).get("lang");
  if (requested && requested !== "auto") return matchLanguage(requested) ?? "en";
  if (requested !== "auto") {
    if (route) return route;
    try {
      const saved = matchLanguage(localStorage.getItem(preference));
      if (saved) return saved;
    } catch {
      // Standalone files and private browsing can have storage disabled.
    }
  }
  return matchLanguage(navigator.languages?.[0] || navigator.language) ?? "en";
}

export function rememberLanguage(language: Language) {
  try {
    localStorage.setItem(preference, language);
  } catch {
    // Language-specific URLs still work without storage.
  }
}
