import { createRoot } from "react-dom/client";
import "../styles.css";
import { PurchaseDemo } from "./receiving/PurchaseDemo.js";
import { useLanguage } from "./useLanguage.js";

function ReceivingDemo() {
  const { language, switchLanguage } = useLanguage({
    en: "HelpfulFlow · Receiving demo",
    zh: "HelpfulFlow · 采购入库演示",
  });
  return (
    <PurchaseDemo
      language={language}
      onLanguageChange={() => switchLanguage(language === "zh" ? "en" : "zh")}
    />
  );
}

document.body.style.margin = "0";
const root = document.getElementById("demo");
if (root) createRoot(root).render(<ReceivingDemo />);
