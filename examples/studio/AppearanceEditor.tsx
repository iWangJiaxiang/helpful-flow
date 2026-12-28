import { Check, Download, Monitor, Moon, RotateCcw, Sun } from "lucide-react";
import type { CSSProperties } from "react";
import type { FlowAppearance, FlowLayout } from "../../src/index.js";
import { download } from "./files.js";
import { useStudioLabels } from "./messages.js";

interface AppearanceEditorProps {
  appearance: FlowAppearance;
  layout: FlowLayout;
  targetHeight?: number;
  maxHeight?: number;
  onHeight: (field: "targetHeight" | "maxHeight", height: number | undefined) => void;
  onLayout: (layout: FlowLayout) => void;
  onStyle: (appearance: FlowAppearance) => void;
  onReset: () => void;
}

function StyleSample({ skin }: { skin: string }) {
  return (
    <svg viewBox="0 0 86 56" className="studio-sample" data-sample={skin} aria-hidden="true">
      <path
        d="M28 28C49 28 38 14 58 14M28 28C49 28 38 42 58 42"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <rect x="9" y="19" width="24" height="18" rx="4" />
      <rect x="55" y="6" width="22" height="16" rx="4" />
      <rect x="55" y="34" width="22" height="16" rx="4" />
      <path
        d="M15 28h12M61 14h10M61 42h10"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Toggle({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="studio-setting">
      {label}
      <input
        type="checkbox"
        role="switch"
        aria-checked={checked}
        checked={checked}
        onChange={onToggle}
      />
    </label>
  );
}

export function AppearanceEditor({
  appearance,
  layout,
  onLayout,
  targetHeight,
  maxHeight,
  onHeight,
  onStyle,
  onReset,
}: AppearanceEditorProps) {
  const labels = useStudioLabels();
  const colors = [
    [labels.orange, "#ed602c"],
    [labels.blue, "#3878ed"],
    [labels.violet, "#8754e6"],
    [labels.rose, "#e84f88"],
    [labels.green, "#14986e"],
    [labels.graphite, "#343840"],
  ] as const;

  const themes = [
    { id: "light", name: labels.light, Icon: Sun },
    { id: "dark", name: labels.dark, Icon: Moon },
    { id: "system", name: labels.system, Icon: Monitor },
  ] as const;

  const skins = [
    { id: "soft", name: labels.soft },
    { id: "minimal", name: labels.minimal },
    { id: "bold", name: labels.bold },
  ] as const;

  const connectors = [
    { id: "curve", name: labels.curve, path: "M3 15C12 15 8 3 17 3" },
    { id: "step", name: labels.stepped, path: "M3 15H10V3H17" },
    { id: "straight", name: labels.straight, path: "M3 15L17 3" },
  ] as const;

  const {
    skin,
    theme = "system",
    accent,
    edgeStyle = "curve",
    density,
    animateEdges = false,
  } = appearance;
  const radius =
    appearance.nodeRadius ??
    (skin === "soft" ? 16 : skin === "minimal" ? 8 : skin === "bold" ? 10 : 12);
  const grid = appearance.grid ?? skin !== "minimal";
  const custom = accent && !colors.some(([, value]) => value === accent);
  function update(patch: FlowAppearance) {
    onStyle({ ...appearance, ...patch });
  }
  return (
    <>
      <div className="studio-fields">
        <section>
          <div className="studio-field">
            <h3>{labels.skin}</h3>
            <div className="studio-skins">
              {skins.map(({ id, name }) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={skin === id}
                  onClick={() => update({ skin: id })}
                >
                  <StyleSample skin={id} />
                  <span>{name}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="studio-field">
            <h3>{labels.accent}</h3>
            <div className="studio-swatches">
              {colors.map(([name, value]) => (
                <button
                  type="button"
                  key={value}
                  title={name}
                  aria-label={name}
                  aria-pressed={accent === value}
                  style={{ "--swatch": value } as CSSProperties}
                  onClick={() => update({ accent: value })}
                >
                  {accent === value && <Check size={15} strokeWidth={3} />}
                </button>
              ))}
              <label
                className="studio-color"
                title={labels.customColor}
                style={{ "--swatch": custom ? accent : undefined } as CSSProperties}
              >
                <input
                  aria-label={labels.customColor}
                  type="color"
                  value={accent ?? "#2658cf"}
                  onChange={(event) => update({ accent: event.target.value })}
                />
              </label>
            </div>
          </div>
          <div className="studio-field">
            <h3>{labels.mode}</h3>
            <div className="studio-segment">
              {themes.map(({ id, name, Icon }) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={theme === id}
                  onClick={() => update({ theme: id })}
                >
                  <Icon size={15} />
                  {name}
                </button>
              ))}
            </div>
          </div>
        </section>
        <section>
          <label className="studio-setting">
            {labels.layout}
            <select value={layout} onChange={(event) => onLayout(event.target.value as FlowLayout)}>
              <option value="auto">{labels.auto}</option>
              <option value="wrap">{labels.wrap}</option>
              <option value="horizontal">{labels.horizontal}</option>
              <option value="vertical">{labels.vertical}</option>
              <option value="list">{labels.list}</option>
            </select>
          </label>
          {layout === "wrap" &&
            (["targetHeight", "maxHeight"] as const).map((field) => (
              <label key={field} className="studio-setting">
                {labels[field]}
                <input
                  type="number"
                  name={field}
                  min="1"
                  placeholder={
                    field === "targetHeight" ? String(maxHeight ?? 360) : labels.unlimited
                  }
                  value={(field === "targetHeight" ? targetHeight : maxHeight) ?? ""}
                  onChange={(event) => {
                    const input = event.currentTarget;
                    if (input.validity.valid)
                      onHeight(field, input.value ? input.valueAsNumber : undefined);
                  }}
                />
              </label>
            ))}
          <label className="studio-setting studio-range">
            {labels.radius}
            <input
              type="range"
              min="0"
              max="28"
              value={radius}
              onChange={(event) => update({ nodeRadius: event.target.valueAsNumber })}
              style={{ "--percent": `${(radius / 28) * 100}%` } as CSSProperties}
            />
            <output>{radius} px</output>
          </label>
          <div className="studio-field">
            <h3>{labels.connectors}</h3>
            <div className="studio-segment">
              {connectors.map(({ id, name, path }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={edgeStyle === id}
                  onClick={() => update({ edgeStyle: id })}
                >
                  <svg width="17" height="16" viewBox="0 0 20 18" aria-hidden="true">
                    <path d={path} fill="none" stroke="currentColor" strokeWidth="1.6" />
                    <circle cx="3" cy="15" r="2.3" fill="currentColor" />
                    <circle cx="17" cy="3" r="2.3" fill="currentColor" />
                  </svg>
                  {name}
                </button>
              ))}
            </div>
          </div>
        </section>
        <section>
          <Toggle
            label={labels.animate}
            checked={animateEdges}
            onToggle={() => update({ animateEdges: !animateEdges })}
          />
          <Toggle label={labels.grid} checked={grid} onToggle={() => update({ grid: !grid })} />
          <Toggle
            label={labels.compact}
            checked={density === "compact"}
            onToggle={() => update({ density: density === "compact" ? "comfortable" : "compact" })}
          />
        </section>
      </div>
      <footer className="studio-actions">
        <button type="button" onClick={onReset}>
          <RotateCcw size={15} />
          {labels.resetStyle}
        </button>
        <button
          type="button"
          onClick={() => download("workflow.appearance.json", JSON.stringify(appearance, null, 2))}
        >
          <Download size={15} />
          {labels.saveStyle}
        </button>
      </footer>
    </>
  );
}
