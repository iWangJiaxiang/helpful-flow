import * as Dialog from "@radix-ui/react-dialog";
import { Check, Copy, Download, Play, Search, X } from "lucide-react";
import { type ReactNode, useState } from "react";
import { getAgentContext, serializeAgentGuide } from "../../src/agent.js";
import { type CompiledFlow, type FlowModule, serializeFlow } from "../../src/dsl.js";
import { PurchaseDemo } from "../receiving/PurchaseDemo.js";
import { download, reactExample, readStyle } from "./files.js";
import { explainError, useStudioLabels } from "./messages.js";

export function StudioDialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const labels = useStudioLabels();
  // The toolbar lives outside this controlled Dialog.Root, so Radix has no trigger ref.
  const [opener] = useState(() => document.activeElement);
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="studio-backdrop" />
        <Dialog.Content
          className="studio-modal"
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            if (opener instanceof HTMLElement && opener.isConnected) {
              event.preventDefault();
              opener.focus({ preventScroll: true });
            }
          }}
        >
          <header>
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close aria-label={labels.close}>
              <X size={18} />
            </Dialog.Close>
          </header>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

interface ModuleConflictProps {
  group: FlowModule;
  existing: readonly FlowModule[];
  canReplace: boolean;
  onImport: (group: FlowModule, replace: boolean) => void;
  onClose: () => void;
}

export function ModuleConflict({
  group,
  existing,
  canReplace,
  onImport,
  onClose,
}: ModuleConflictProps) {
  const labels = useStudioLabels();
  const [error, setError] = useState("");
  const longestStep = Math.max(0, ...group.steps.map((step) => step.id.length));
  const limit = longestStep ? 63 - longestStep : 64;
  const used = new Set(existing.map((item) => item.id));
  let suffix = 2;
  let suggestion = group.id;
  while (used.has(suggestion)) {
    const ending = String(suffix++);
    const available = limit - ending.length - 1;
    suggestion = available > 0 ? `${group.id.slice(0, available)}-${ending}` : ending;
    if (suggestion.length > limit) {
      suggestion = "";
      break;
    }
  }

  function submit(id: string, replace: boolean) {
    try {
      onImport({ ...group, id }, replace);
    } catch (reason) {
      setError(explainError(reason, labels.locale, labels.combineError));
    }
  }

  return (
    <StudioDialog title={labels.conflict} onClose={onClose}>
      <form
        className="studio-form studio-conflict"
        onSubmit={(event) => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          submit(String(fields.get("alias")).trim(), false);
        }}
      >
        <p>{labels.conflictHint(group.id, group.steps.length)}</p>
        <label>
          {labels.newId}
          <input
            name="alias"
            maxLength={limit}
            required
            defaultValue={suggestion}
            onChange={() => setError("")}
          />
        </label>
        <button type="submit" className="studio-solid">
          {labels.asNew}
        </button>
        {canReplace && (
          <>
            <p>{labels.replaceTip}</p>
            <button type="button" className="studio-outline" onClick={() => submit(group.id, true)}>
              {labels.replace}
            </button>
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </form>
    </StudioDialog>
  );
}

function CopyButton({ text }: { text: string }) {
  const labels = useStudioLabels();
  const [status, setStatus] = useState<"copy" | "manual" | "copied">("copy");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const fallback = document.createElement("textarea");
      fallback.value = text;
      document.activeElement?.closest('[role="dialog"]')?.append(fallback);
      fallback.select();
      const copied = document.execCommand("copy");
      fallback.remove();
      if (!copied) {
        setStatus("manual");
        return;
      }
    }
    setStatus("copied");
    window.setTimeout(() => setStatus("copy"), 1600);
  }
  return (
    <button type="button" className="studio-solid" onClick={copy}>
      {status === "copied" ? <Check size={15} /> : <Copy size={15} />}
      {labels[status]}
    </button>
  );
}

function ExportFile({ name, code }: { name: string; code: string }) {
  const labels = useStudioLabels();
  return (
    <>
      <pre>
        <code>{code}</code>
      </pre>
      <footer>
        <code>{name}</code>
        <button type="button" className="studio-outline" onClick={() => download(name, code)}>
          <Download size={15} />
          {labels.download}
        </button>
        <CopyButton text={code} />
      </footer>
    </>
  );
}

export function AgentGuide({ flow }: { flow: CompiledFlow }) {
  const labels = useStudioLabels();
  const [demoOpen, setDemoOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const context = getAgentContext(flow, searching ? { query } : {});
  const count = context.steps.length;
  return (
    <>
      <div className="studio-segment">
        <button type="button" aria-pressed={!searching} onClick={() => setSearching(false)}>
          {labels.agentIndex} · llms.txt
        </button>
        <button type="button" aria-pressed={searching} onClick={() => setSearching(true)}>
          {labels.agentQuery} · JSON
        </button>
        <Dialog.Root open={demoOpen} onOpenChange={setDemoOpen}>
          <Dialog.Trigger className="studio-agent-demo">
            <Play size={13} />
            {labels.agentDemo}
          </Dialog.Trigger>
          <Dialog.Portal>
            {/* Give the full-screen demo its own scroll scope inside the Studio dialog. */}
            <Dialog.Overlay />
            <Dialog.Content className="receive-fullscreen" aria-describedby={undefined}>
              <Dialog.Title className="helpful-flow-sr">{labels.agentDemo}</Dialog.Title>
              <PurchaseDemo
                language={labels.locale === "zh-CN" ? "zh" : "en"}
                onClose={() => setDemoOpen(false)}
              />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
      {searching ? (
        <label className="studio-agent-search">
          <Search size={16} />
          <input
            type="search"
            aria-label={labels.agentSearch}
            placeholder={labels.agentSearch}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <span role="status">{count ? `${labels.agentResults} ${count}` : labels.agentEmpty}</span>
        </label>
      ) : (
        <p className="studio-agent-hint">{labels.agentHint}</p>
      )}
      <ExportFile
        key={searching ? `query-${query}` : "index"}
        name={searching ? "workflow.agent.json" : "llms.txt"}
        code={
          searching
            ? `${JSON.stringify(context, null, 2)}\n`
            : serializeAgentGuide(context, labels.locale)
        }
      />
    </>
  );
}

export function ExportCode({ flow, source }: { flow: CompiledFlow; source: string }) {
  const labels = useStudioLabels();
  const files = {
    dialog: { name: "Workflow.tsx", code: reactExample(flow, false, labels.locale) },
    inline: { name: "Workflow.tsx", code: reactExample(flow, true, labels.locale) },
    source: { name: "workflow.flow.json", code: source },
    typescript: { name: "workflow.ts", code: serializeFlow(flow, "ts") },
    appearance: {
      name: "workflow.appearance.json",
      code: JSON.stringify(readStyle(flow), null, 2),
    },
  };
  const [tab, setTab] = useState<keyof typeof files>("dialog");
  return (
    <>
      <div className="studio-segment">
        {(Object.keys(files) as Array<keyof typeof files>).map((key) => (
          <button type="button" key={key} aria-pressed={key === tab} onClick={() => setTab(key)}>
            {labels[key]}
          </button>
        ))}
      </div>
      <ExportFile key={tab} {...files[tab]} />
    </>
  );
}

export function Guide() {
  const labels = useStudioLabels();
  const install = "npm install helpful-flow";
  return (
    <article className="studio-guide">
      <h3>{labels.prepare}</h3>
      <p>{labels.prepareBody}</p>
      <h3>{labels.separate}</h3>
      <p>{labels.separateBody}</p>
      <h3>{labels.react}</h3>
      <div className="studio-install">
        <code>{install}</code>
        <CopyButton text={install} />
      </div>
      <p>{labels.reactBody}</p>
      <h3>{labels.verify}</h3>
      <p>{labels.verifyBody}</p>
      <pre>npx --no-install helpful-flow check workflow.flow.json</pre>
      <p>{labels.local}</p>
      <h3>{labels.agentHelp}</h3>
      <p>{labels.agentBody}</p>
    </article>
  );
}
