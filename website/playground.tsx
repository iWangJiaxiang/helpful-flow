import { createRoot } from "react-dom/client";
import { WritingGuide } from "./WritingGuide.js";

import chinese from "./writing.zh.json";

const labels = document.documentElement.lang.startsWith("zh") ? chinese : undefined;
const mount = document.getElementById("flow-example");
if (mount) {
  const root = createRoot(mount);
  let revision = 0;
  const render = () => {
    const dark = document.documentElement.dataset.theme === "dark";
    root.render(<WritingGuide labels={labels} key={revision} theme={dark ? "dark" : "light"} />);
  };
  render();
  document.querySelector("[data-reset]")?.addEventListener("click", () => {
    revision++;
    render();
  });
  new MutationObserver(render).observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  });
}
