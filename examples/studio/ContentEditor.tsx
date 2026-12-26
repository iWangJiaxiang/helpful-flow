import { ArrowRight, Check, Download, Plus, X } from "lucide-react";
import { useState } from "react";
import type { CompiledFlow, FlowStep } from "../../src/dsl.js";
import { flowSymbols, flowTones, prepareFlow } from "../../src/index.js";
import { AddStep } from "./AddStep.js";
import { download, formatSource, maxSourceBytes, type Source } from "./files.js";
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
  const [saved, setSaved] = useState(false);
  const { nodes, edges } = prepareFlow(flow.nodes, flow.edges);
  const step = nodes.find((item) => item.id === currentId) ?? nodes[0];
  const addStep = (
    <AddStep flow={flow} source={source} from={step} onSave={onSave} onSelect={onSelect} />
  );
  const groups = asModularFlow(source, flow).modules;
  const modules = groups.length > 0 && (
    <section>
      <h3>内容模块</h3>
      {groups.map((group) => {
        if (group.steps.some((node) => node.id.length > 62)) {
          return (
            <small key={group.id}>
              模块前缀至少需要两个字符。请先在 JSON 中把步骤 ID 缩短至 62
              个字符以内，并同步更新引用。
            </small>
          );
        }
        const contents = formatSource(group);
        if (new TextEncoder().encode(contents).length > maxSourceBytes) {
          return <small key={group.id}>模块 {group.id} 超过 256 KiB，请先拆分内容。</small>;
        }
        return (
          <button
            type="button"
            className="studio-outline"
            key={group.id}
            onClick={() => download(`${group.id}.module.json`, contents)}
          >
            <Download size={15} />
            {group.id} · {group.steps.length} 个步骤
          </button>
        );
      })}
      <small>在另一张图中导入模块，在「下一步」连接两个模块。组合会另存为新草稿。</small>
    </section>
  );
  if (!step) {
    return (
      <div className="studio-fields">
        <section>
          <h3>{flow.nodes.length ? "所有步骤均已隐藏" : "创建第一个步骤"}</h3>
          {addStep}
          <button className="studio-outline" type="button" onClick={onCreate}>
            新建流程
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
  return (
    <div className="studio-fields">
      <section>
        <div className="studio-setting">
          <h3>流程步骤</h3>
          <button type="button" onClick={onCreate}>
            <Plus size={15} />
            新建流程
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
                <small>禁用</small>
              ) : (
                flow.currentId === node.id && <small>默认</small>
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
            编辑步骤 <code>{step.id}</code>
          </h3>
          <label>
            名称
            <input
              name="label"
              required
              maxLength={80}
              pattern=".*\S.*"
              defaultValue={step.label}
            />
          </label>
          <label>
            说明
            <textarea name="description" rows={2} maxLength={300} defaultValue={step.description} />
          </label>
          <label>
            站内地址
            <input
              name="href"
              placeholder="/path、?query 或 #fragment"
              maxLength={1024}
              defaultValue={step.href}
            />
          </label>
          <label>
            搜索别名
            <textarea
              name="keywords"
              rows={2}
              placeholder="每行一个，最多 16 个"
              defaultValue={step.keywords?.join("\n")}
            />
          </label>
          <div className="studio-pair">
            <label>
              图标
              <select name="symbol" defaultValue={step.symbol ?? ""}>
                <option value="">序号</option>
                {flowSymbols.map((symbol) => (
                  <option key={symbol}>{symbol}</option>
                ))}
              </select>
            </label>
            <label>
              颜色
              <select name="tone" defaultValue={step.tone ?? ""}>
                <option value="">默认</option>
                {flowTones.map((tone) => (
                  <option key={tone}>{tone}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="studio-setting">
            默认当前步骤
            <input type="checkbox" name="current" defaultChecked={flow.currentId === step.id} />
          </label>
          <button type="submit" className="studio-solid">
            {saved && <Check size={16} />}
            {saved ? "已应用" : "应用修改"}
          </button>
        </form>
      </section>
      <section>
        <h3>下一步</h3>
        {next.length === 0 && <small>此步骤没有后续连线。</small>}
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
                aria-label={`移除连线至 ${target?.label}`}
                title="移除这条连线"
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
        {destinations.length > 0 && (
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
              连接到已有步骤
              <select name="target" required>
                {destinations.map((node) => (
                  <option key={node.id} value={node.id}>
                    {node.label} · {node.id}
                  </option>
                ))}
              </select>
            </label>
            <input
              name="condition"
              aria-label="分支条件"
              placeholder="分支条件（可选）"
              maxLength={64}
            />
            <button className="studio-outline" type="submit">
              添加连线
            </button>
          </form>
        )}
        <details className="studio-remove">
          <summary>移除当前步骤</summary>
          <p>将同时移除「{step.label}」的所有连线，前后步骤不会自动连接。</p>
          <button
            type="button"
            className="studio-outline"
            onClick={() => {
              const remaining = nodes.find((node) => node.id !== step.id);
              if (onSave(removeStep(source, flow, step.id))) onSelect(remaining?.id);
            }}
          >
            确认移除
          </button>
        </details>
      </section>
    </div>
  );
}
