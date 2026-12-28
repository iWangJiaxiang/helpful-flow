import { ArrowRight, Check, Download, Plus, X } from "lucide-react";
import { useState } from "react";
import type { CompiledFlow, FlowStep } from "../../src/dsl.js";
import { flowSymbols, flowTones, prepareFlow } from "../../src/index.js";
import { AddStep } from "./AddStep.js";
import { download, formatSource, maxSourceBytes, type Source } from "./files.js";
import { useStudioLabels } from "./messages.js";
import { asModularFlow, editGraph, removeStep } from "./structure.js";

interface ContentEditorProps {
  source: Source;
  flow: CompiledFlow;
  currentId?: string;
  onSelect: (id: string | undefined) => void;
  onSave: (source: Source) => boolean;
  onCreate: () => void;
}

function replaceStep(source: Source, step: FlowStep): Source {
  if ("steps" in source) {
    return { ...source, steps: source.steps.map((item) => (item.id === step.id ? step : item)) };
  }
  return {
    ...source,
    modules: source.modules.map((group) => ({
      ...group,
      steps: group.steps.map((item) =>
        `${group.id}:${item.id}` === step.id ? { ...step, id: item.id } : item,
      ),
    })),
  };
}

export function ContentEditor({
  flow,
  source,
  currentId,
  onSelect,
  onSave,
  onCreate,
}: ContentEditorProps) {
  const labels = useStudioLabels();
  const [saved, setSaved] = useState(false);
  const { nodes, edges } = prepareFlow(flow.nodes, flow.edges);
  const step = nodes.find((item) => item.id === currentId) ?? nodes[0];
  const addStep = (
    <AddStep flow={flow} source={source} from={step} onSave={onSave} onSelect={onSelect} />
  );
  const groups = asModularFlow(source, flow).modules;
  const modules = groups.length > 0 && (
    <section>
      <h3>{labels.modules}</h3>
      {groups.map((group) => {
        if (group.steps.some((node) => node.id.length > 62)) {
          return <small key={group.id}>{labels.prefixLimit}</small>;
        }
        const contents = formatSource(group);
        if (new TextEncoder().encode(contents).length > maxSourceBytes) {
          return <small key={group.id}>{labels.splitModule(group.id)}</small>;
        }
        return (
          <button
            type="button"
            className="studio-outline"
            key={group.id}
            onClick={() => download(`${group.id}.module.json`, contents)}
          >
            <Download size={15} />
            {group.id} · {group.steps.length}{" "}
            {group.steps.length === 1 ? labels.step : labels.steps}
          </button>
        );
      })}
      <small>{labels.moduleReuse}</small>
    </section>
  );
  if (!step) {
    return (
      <div className="studio-fields">
        <section>
          <h3>{flow.nodes.length ? labels.hidden : labels.firstStep}</h3>
          {addStep}
          <button className="studio-outline" type="button" onClick={onCreate}>
            {labels.newFlow}
          </button>
        </section>
        {modules}
      </div>
    );
  }
  const next = edges.filter((edge) => edge.source === step.id);
  const destinations = nodes.filter(
    (node) => node.id !== step.id && !next.some((edge) => edge.target === node.id),
  );
  const canLoop = !next.some((edge) => edge.target === step.id);
  return (
    <div className="studio-fields">
      <section>
        <div className="studio-setting">
          <h3>{labels.workflowSteps}</h3>
          <button type="button" onClick={onCreate}>
            <Plus size={15} />
            {labels.newFlow}
          </button>
        </div>
        <div className="studio-steps">
          {nodes.map((node, index) => (
            <button
              key={node.id}
              type="button"
              onClick={() => {
                onSelect(node.id);
                setSaved(false);
              }}
              aria-pressed={step.id === node.id}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{node.label}</strong>
              {node.disabled ? (
                <small>{labels.disabled}</small>
              ) : (
                flow.currentId === node.id && <small>{labels.defaultLabel}</small>
              )}
            </button>
          ))}
        </div>
        {addStep}
      </section>
      {modules}
      <section>
        <form
          className="studio-form"
          key={step.id}
          onChange={() => setSaved(false)}
          onSubmit={(event) => {
            event.preventDefault();
            const fields = new FormData(event.currentTarget);
            const getText = (key: string) => String(fields.get(key) ?? "").trim();
            const keywords = getText("keywords")
              .split("\n")
              .map((keyword) => keyword.trim())
              .filter(Boolean);
            const updated: FlowStep = {
              ...step,
              keywords: keywords.length ? keywords : undefined,
              label: getText("label"),
              description: getText("description") || undefined,
              href: getText("href") || undefined,
              symbol: (getText("symbol") as FlowStep["symbol"]) || undefined,
              tone: (getText("tone") as FlowStep["tone"]) || undefined,
            };
            const document = replaceStep(source, updated);
            if (fields.has("current")) document.currentId = step.id;
            else if (document.currentId === step.id) delete document.currentId;
            setSaved(onSave(document));
          }}
        >
          <h3>
            {labels.editStep} <code>{step.id}</code>
          </h3>
          <label>
            {labels.name}
            <input
              name="label"
              required
              maxLength={80}
              pattern=".*\S.*"
              defaultValue={step.label}
            />
          </label>
          <label>
            {labels.description}
            <textarea name="description" rows={2} maxLength={300} defaultValue={step.description} />
          </label>
          <label>
            {labels.path}
            <input
              name="href"
              placeholder={labels.pathExample}
              maxLength={1024}
              defaultValue={step.href}
            />
          </label>
          <label>
            {labels.keywords}
            <textarea
              name="keywords"
              rows={2}
              placeholder={labels.aliases}
              defaultValue={step.keywords?.join("\n")}
            />
          </label>
          <div className="studio-pair">
            <label>
              {labels.icon}
              <select name="symbol" defaultValue={step.symbol ?? ""}>
                <option value="">{labels.number}</option>
                {flowSymbols.map((symbol) => (
                  <option key={symbol} value={symbol}>
                    {labels.symbols[symbol]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {labels.color}
              <select name="tone" defaultValue={step.tone ?? ""}>
                <option value="">{labels.defaultLabel}</option>
                {flowTones.map((tone) => (
                  <option key={tone} value={tone}>
                    {labels.tones[tone]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="studio-setting">
            {labels.initial}
            <input type="checkbox" name="current" defaultChecked={flow.currentId === step.id} />
          </label>
          <button type="submit" className="studio-solid">
            {saved && <Check size={16} />}
            {saved ? labels.applied : labels.apply}
          </button>
        </form>
      </section>
      <section>
        <h3>{labels.nextSteps}</h3>
        {next.length === 0 && <small>{labels.noLinks}</small>}
        {next.map((edge) => {
          const target = nodes.find((node) => node.id === edge.target);
          return (
            <div className="studio-path" key={edge.target}>
              <button type="button" onClick={() => onSelect(edge.target)}>
                {edge.label} <ArrowRight size={15} />
                {target?.label}
              </button>
              <button
                type="button"
                aria-label={`${labels.removeLinkTo} ${target?.label}`}
                title={labels.removeLink}
                onClick={() => {
                  const remaining = flow.edges.filter(
                    (item) => item.source !== edge.source || item.target !== edge.target,
                  );
                  onSave(editGraph(source, flow.nodes, remaining));
                }}
              >
                <X size={15} />
              </button>
            </div>
          );
        })}
        {(destinations.length > 0 || canLoop) && (
          <form
            className="studio-form"
            onSubmit={(event) => {
              event.preventDefault();
              const fields = new FormData(event.currentTarget);
              const target = String(fields.get("target"));
              const label = String(fields.get("condition")).trim() || undefined;
              const edge = { source: step.id, target, label };
              if (onSave(editGraph(source, flow.nodes, [...flow.edges, edge])))
                event.currentTarget.reset();
            }}
          >
            <label>
              {labels.connectTo}
              <select name="target" required>
                {destinations.map((node) => (
                  <option key={node.id} value={node.id}>
                    {node.label} · {node.id}
                  </option>
                ))}
                {canLoop && (
                  <option value={step.id}>
                    {labels.backToStep} · {step.label}
                  </option>
                )}
              </select>
            </label>
            <input
              name="condition"
              aria-label={labels.condition}
              placeholder={labels.optional}
              maxLength={64}
            />
            <button className="studio-outline" type="submit">
              {labels.addLink}
            </button>
          </form>
        )}
        <details className="studio-remove">
          <summary>{labels.removeStep}</summary>
          <p>{labels.deleteWarning(step.label)}</p>
          <button
            type="button"
            className="studio-outline"
            onClick={() => {
              const remaining = nodes.find((node) => node.id !== step.id);
              if (onSave(removeStep(source, flow, step.id))) onSelect(remaining?.id);
            }}
          >
            {labels.confirmRemove}
          </button>
        </details>
      </section>
    </div>
  );
}
