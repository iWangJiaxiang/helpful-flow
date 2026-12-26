import { detectLanguage, matchLanguage, rememberLanguage } from "../examples/language.js";

const { route, root, page } = document.documentElement.dataset;
const language = detectLanguage(matchLanguage(route));
const shown = matchLanguage(document.documentElement.lang);
if (language !== shown) {
  const destination = new URL(`${root}${language}/${page}`, location.href);
  destination.search = location.search;
  destination.hash = location.hash;
  location.replace(destination);
}

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>("a[data-language]");
  const selected = matchLanguage(link?.dataset.language);
  if (selected && !event.ctrlKey && !event.metaKey && !event.shiftKey) rememberLanguage(selected);
});
