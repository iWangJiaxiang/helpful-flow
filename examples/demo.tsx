import {
  Check,
  ChevronRight,
  Clapperboard,
  Languages,
  Moon,
  SlidersHorizontal,
  Sun,
} from "lucide-react";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { homepage, version } from "../package.json";
import { type EdgeStyle, type FlowLayout, HelpfulFlow } from "../src/index.js";
import { exampleFlow, scenarios } from "./flows.js";
import { useLanguage } from "./useLanguage.js";
import "../styles.css";
import "./demo.css";

const colors = [
  { name: "Blue", chinese: "蓝色", light: "#2658cf", dark: "#95b6ff" },
  { name: "Violet", chinese: "紫色", light: "#7540ce", dark: "#c6a1ff" },
  { name: "Teal", chinese: "青色", light: "#047565", dark: "#65e1c6" },
  { name: "Rose", chinese: "玫红", light: "#ba315d", dark: "#ffa5c4" },
  { name: "Amber", chinese: "琥珀色", light: "#a55607", dark: "#ffb662" },
];

function readLocation() {
  const [group, id] = location.hash.slice(1).split("/");
  const scenario = scenarios.find((name) => name === group) ?? "procurement";
  return { scenario, id };
}

export function Demo({ initialOpen = false }: { initialOpen?: boolean }) {
  const [route, setRoute] = useState(readLocation);
  const { language, locale, switchLanguage } = useLanguage({
    en: "HelpfulFlow · Workflow demo",
    zh: "HelpfulFlow · 流程图演示",
  });
  const english = language === "en";
  const [dark, setDark] = useState(false);
  const [color, setColor] = useState(colors[0]);
  const [layout, setLayout] = useState<FlowLayout>("auto");
  const [edgeStyle, setEdgeStyle] = useState<EdgeStyle>("curve");
  const [compact, setCompact] = useState(false);
  const [hover, setHover] = useState(true);
  const [radius, setRadius] = useState(12);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const flow = exampleFlow(route.scenario, english);
  const current =
    flow.nodes.find((node) => node.id === route.id && !node.disabled) ?? flow.nodes[1];
  const accent = dark ? color?.dark : color?.light;

  useEffect(() => {
    const update = () => setRoute(readLocation());
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);

  const replayLink = (
    <a
      className="demo-replay"
      href={`${homepage}preview/HelpfulFlow-Agent.html?lang=${language}&mode=codex`}
      target="_blank"
      rel="noreferrer"
    >
      <Clapperboard size={16} />
      {english ? "Codex replay" : "Codex 实录"}
    </a>
  );
  const languageButton = (
    <button
      type="button"
      className="demo-language"
      lang={english ? "zh-CN" : "en"}
      onClick={() => switchLanguage(english ? "zh" : "en")}
    >
      <Languages size={17} />
      {english ? "中文" : "English"}
    </button>
  );
  if (!current) return null;
  return (
    <main className="demo" data-dark={dark} style={{ "--brand": accent } as React.CSSProperties}>
      <header className="demo-bar">
        <div className="demo-container demo-line">
          <div className="demo-logo" aria-hidden="true" />
          <strong>HelpfulFlow</strong>
          <span className="demo-version">v{version}</span>
          {languageButton}
          <button
            type="button"
            aria-label={english ? "Toggle dark theme" : "切换深浅色"}
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </div>
      </header>
      <div className="demo-container demo-main">
        <nav aria-label={english ? "Examples" : "业务示例"}>
          {scenarios.map((name) => (
            <a
              key={name}
              href={`#${name}`}
              aria-current={route.scenario === name ? "page" : undefined}
            >
              {exampleFlow(name, english).title}
            </a>
          ))}
          {replayLink}
        </nav>
        <div className="demo-line demo-breadcrumb">
          {english ? "Demo" : "流程演示"} <ChevronRight size={14} /> {flow.title}
        </div>
        <div className="demo-line demo-heading">
          <h1>{current.label}</h1>
          <HelpfulFlow
            {...flow}
            currentId={current.id}
            defaultOpen={initialOpen}
            hotkey="k"
            layout={layout}
            theme={dark ? "dark" : "light"}
            density={compact ? "compact" : "comfortable"}
            locale={locale}
            renderFooter={({ defaultContent }) => (
              <>
                {defaultContent}
                {languageButton}
              </>
            )}
            edgeStyle={edgeStyle}
            openOnHover={hover}
            tokens={{ accent, "node-radius": `${radius}px`, radius: `${radius + 7}px` }}
          />
        </div>
        <div className="demo-columns">
          <section className="demo-page">
            <div className="demo-banner">
              {current.icon}
              <div>
                <h2>{current.description}</h2>
                <p>
                  {english
                    ? "Open Workflow beside the title to see where you can go from here."
                    : "点标题旁的「业务流程」，看看接下来可以去哪一步。"}
                </p>
              </div>
            </div>
            <label>
              {english ? "Working notes" : "工作备注"}
              <textarea
                placeholder={
                  english
                    ? "What do you want to remember about this step?"
                    : "这一步有什么要记下来的？"
                }
                value={notes[current.id] ?? ""}
                onChange={(event) => setNotes({ ...notes, [current.id]: event.target.value })}
              />
            </label>
            <p>
              {english
                ? "Come back to this step to see your note. Refreshing clears all notes."
                : "换个步骤再回来，这条备注还在。刷新页面会清空所有备注。"}
            </p>
          </section>
          <aside>
            <h2 className="demo-line">
              <SlidersHorizontal size={18} />
              {english ? "Appearance & behavior" : "样式与交互"}
            </h2>
            <div className="demo-setting">
              {english ? "Accent" : "强调色"}
              <div className="demo-swatches">
                {colors.map((swatch) => (
                  <button
                    type="button"
                    key={swatch.name}
                    aria-label={english ? swatch.name : swatch.chinese}
                    aria-pressed={swatch === color}
                    style={{ background: dark ? swatch.dark : swatch.light }}
                    onClick={() => setColor(swatch)}
                  >
                    {swatch === color && <Check size={16} />}
                  </button>
                ))}
              </div>
            </div>
            <label className="demo-setting">
              {english ? "Corner radius" : "节点圆角"}
              <input
                type="range"
                min={0}
                max={24}
                value={radius}
                onChange={(event) => setRadius(event.target.valueAsNumber)}
              />
              <output>{radius}px</output>
            </label>
            <label className="demo-setting">
              {english ? "Layout" : "布局"}
              <select
                value={layout}
                onChange={(event) => setLayout(event.target.value as FlowLayout)}
              >
                <option value="auto">{english ? "Automatic" : "自动"}</option>
                <option value="horizontal">{english ? "Horizontal" : "横向"}</option>
                <option value="vertical">{english ? "Vertical" : "纵向"}</option>
                <option value="list">{english ? "List" : "列表"}</option>
              </select>
            </label>
            <label className="demo-setting">
              {english ? "Connectors" : "连线"}
              <select
                value={edgeStyle}
                onChange={(event) => setEdgeStyle(event.target.value as EdgeStyle)}
              >
                <option value="curve">{english ? "Curved" : "曲线"}</option>
                <option value="straight">{english ? "Straight" : "直线"}</option>
                <option value="step">{english ? "Stepped" : "折线"}</option>
              </select>
            </label>
            <label className="demo-setting">
              {english ? "Compact spacing" : "紧凑模式"}
              <input type="checkbox" checked={compact} onChange={() => setCompact(!compact)} />
            </label>
            <label className="demo-setting">
              {english ? "Open on hover" : "悬停打开"}
              <input type="checkbox" checked={hover} onChange={() => setHover(!hover)} />
            </label>
          </aside>
        </div>
        <p className="demo-hint">
          {english ? "Press Ctrl+K or ⌘+K to open the map" : "按 Ctrl + K 或 ⌘ + K 也能打开流程图"}
        </p>
      </div>
    </main>
  );
}

const root = document.getElementById("demo");
if (root) createRoot(root).render(<Demo initialOpen={!location.hash} />);
