import type { CompiledFlow, FlowStep } from "../../src/dsl.js";
import type { Source } from "./files.js";
import { editGraph } from "./structure.js";

interface AddStepProps {
  flow: CompiledFlow;
  source: Source;
  from?: FlowStep;
  onSave: (next: Source) => boolean;
  onSelect: (id: string) => void;
}

export function AddStep({ flow, source, from, onSave, onSelect }: AddStepProps) {
  if (flow.nodes.length >= 64) return <small>已达到 64 个步骤上限。</small>;
  const moduleId =
    from?.id.split(":")[0] ?? ("modules" in source ? source.modules[0]?.id : undefined) ?? "main";
  return (
    <details className="studio-add" open={!from}>
      <summary>添加步骤</summary>
      <form
        className="studio-form"
        onSubmit={(event) => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          const localId = String(fields.get("stepId")).trim();
          const id = "modules" in source ? `${fields.get("group")}:${localId}` : localId;
          const label = String(fields.get("stepLabel")).trim();
          const edges = [...flow.edges];
          if (from && fields.has("connect")) {
            const condition = String(fields.get("branch")).trim();
            edges.push({ source: from.id, target: id, label: condition || undefined });
          }
          const next = editGraph(source, [...flow.nodes, { id, label }], edges);
          if (!flow.nodes.length) next.currentId = id;
          if (onSave(next)) onSelect(id);
        }}
      >
        <label>
          步骤名称
          <input
            name="stepLabel"
            required
            pattern=".*\S.*"
            maxLength={80}
            placeholder="例如，提交审核"
          />
        </label>
        <div className={"modules" in source ? "studio-pair" : undefined}>
          {"modules" in source && (
            <label>
              模块 ID
              <input
                name="group"
                required
                list="studio-groups"
                defaultValue={moduleId}
                pattern="[^:\s]+"
                title="选择已有模块或输入新模块 ID，不含冒号和空格"
                maxLength={62}
              />
              <datalist id="studio-groups">
                {source.modules.map((group) => (
                  <option key={group.id} value={group.id} />
                ))}
              </datalist>
            </label>
          )}
          <label>
            步骤 ID
            <input name="stepId" required pattern=".*\S.*" maxLength={64} placeholder="review" />
          </label>
        </div>
        {"modules" in source && (
          <small>选择已有模块或输入新的模块 ID。步骤 ID 在模块内唯一。</small>
        )}
        {from && (
          <>
            <label className="studio-setting">
              从「{from.label}」连入
              <input name="connect" type="checkbox" defaultChecked />
            </label>
            <input
              name="branch"
              aria-label="新步骤的分支条件"
              placeholder="分支条件（可选）"
              maxLength={64}
            />
          </>
        )}
        <button type="submit" className="studio-solid">
          确认添加
        </button>
      </form>
    </details>
  );
}
