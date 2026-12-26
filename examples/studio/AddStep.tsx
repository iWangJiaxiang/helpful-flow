import type { CompiledFlow, FlowStep } from "../../src/dsl.js";
import type { Source } from "./files.js";
import { useStudioLabels } from "./messages.js";
import { editGraph } from "./structure.js";

interface AddStepProps {
  flow: CompiledFlow;
  source: Source;
  from?: FlowStep;
  onSave: (next: Source) => boolean;
  onSelect: (id: string) => void;
}

export function AddStep({ flow, source, from, onSave, onSelect }: AddStepProps) {
  const labels = useStudioLabels();
  if (flow.nodes.length >= 64) return <small>{labels.stepLimit}</small>;
  const moduleId =
    from?.id.split(":")[0] ?? ("modules" in source ? source.modules[0]?.id : undefined) ?? "main";
  return (
    <details className="studio-add" open={!from}>
      <summary>{labels.addStep}</summary>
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
          {labels.stepLabel}
          <input
            name="stepLabel"
            required
            pattern=".*\S.*"
            maxLength={80}
            placeholder={labels.stepExample}
          />
        </label>
        <div className={"modules" in source ? "studio-pair" : undefined}>
          {"modules" in source && (
            <label>
              {labels.moduleId}
              <input
                name="group"
                required
                list="studio-groups"
                defaultValue={moduleId}
                pattern="[^:\s]+"
                title={labels.moduleHelp}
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
            {labels.stepId}
            <input name="stepId" required pattern=".*\S.*" maxLength={64} placeholder="review" />
          </label>
        </div>
        {"modules" in source && <small>{labels.moduleTip}</small>}
        {from && (
          <>
            <label className="studio-setting">
              {labels.connectFrom(from.label)}
              <input name="connect" type="checkbox" defaultChecked />
            </label>
            <input
              name="branch"
              aria-label={labels.branch}
              placeholder={labels.optional}
              maxLength={64}
            />
          </>
        )}
        <button type="submit" className="studio-solid">
          {labels.confirmStep}
        </button>
      </form>
    </details>
  );
}
