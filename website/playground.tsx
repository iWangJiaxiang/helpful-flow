import { createRoot } from "react-dom/client";
import { WritingGuide } from "./WritingGuide.js";

const mount = document.getElementById("flow-example");
if (mount) {
  const root = createRoot(mount);
  let revision = 0;
  const render = () => {
    const dark = document.documentElement.dataset.theme === "dark";
    root.render(<WritingGuide key={revision} theme={dark ? "dark" : "light"} />);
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
