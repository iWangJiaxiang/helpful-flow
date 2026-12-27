import {
  Check,
  ClipboardCheck,
  FileCode2,
  FilePlus2,
  FileSignature,
  PackageCheck,
  ShoppingCart,
  Warehouse as WarehouseIcon,
  Workflow,
} from "lucide-react";
import { InlineHelpfulFlow } from "../../src/index.js";
import type { Language } from "../language.js";
import type { ReceivingFlow } from "./agent.js";
import en from "./en.json";
import zh from "./zh.json";

const icons: Record<string, typeof Workflow> = {
  request: FilePlus2,
  review: ClipboardCheck,
  direct: ShoppingCart,
  contract: FileSignature,
  receive: PackageCheck,
  inventory: WarehouseIcon,
};

interface PurchaseMapProps {
  language: Language;
  flow: ReceivingFlow;
  focus?: string;
  completed: ReadonlySet<string>;
  neighbors: ReadonlySet<string>;
  onInspect: (step: string) => void;
}

export function PurchaseMap({
  language,
  flow,
  focus,
  completed,
  neighbors,
  onInspect,
}: PurchaseMapProps) {
  const labels = language === "zh" ? zh : en;
  return (
    <section className="receive-panel receive-map">
      <header>
        <h2>
          <Workflow size={18} />
          {labels.flow}
        </h2>
        <span className="receive-tip">{labels.footer}</span>
        <button type="button" onClick={() => onInspect("guide")}>
          <FileCode2 size={16} />
          llms.txt
        </button>
      </header>
      <InlineHelpfulFlow
        title={flow.title}
        locale={language}
        nodes={flow.nodes.map(({ id, label }) => ({ id, label }))}
        edges={flow.edges}
        currentId={focus}
        showHeader={false}
        searchable={false}
        density="compact"
        layout="horizontal"
        tokens={{
          accent: "#d95321",
          edge: "var(--map-line)",
          grid: "var(--map-grid)",
          background: "var(--map-paper)",
          surface: "var(--paper)",
          muted: "var(--quiet)",
          border: "var(--line)",
        }}
        renderFooter={() => null}
        onSelect={(node) => onInspect(node.id)}
        renderNode={({ node, current }) => {
          const Icon = icons[node.id] ?? Workflow;
          const visited = completed.has(node.id);
          return (
            <span
              className="receive-node"
              data-visited={visited}
              data-selected={current}
              data-neighbor={neighbors.has(node.id)}
            >
              <i>
                <Icon size={19} />
              </i>
              <span>
                {node.label}
                <code>{node.id}</code>
              </span>
              {visited && <Check size={15} aria-label={labels.branch} />}
            </span>
          );
        }}
      />
    </section>
  );
}
