import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Pause,
  Play,
  RotateCcw,
  Terminal,
} from "lucide-react";
import { useEffect, useId, useState } from "react";
import { homepage } from "../../package.json";
import { getAgentContext } from "../../src/agent.js";
import type { Language } from "../language.js";
import { download } from "../studio/files.js";
import { type ReceivingFlow, receivingFlow } from "./agent.js";
import run from "./codex-run.json";
import { PurchaseMap } from "./PurchaseMap.js";
import en from "./replay.en.json";
import zh from "./replay.zh.json";

interface ReplayProps {
  language: Language;
  flow: ReceivingFlow;
  onInspect: (step: string) => void;
  inspecting: boolean;
}

interface Frame {
  kind: "start" | "file" | "call" | "reply";
  time: string;
  name: string;
  output: string;
  focus?: string;
  operation?: (typeof run.operations)[number];
}

// The recording stays in its original language, even when the commentary changes.
const frames: Frame[] = [
  { kind: "start", time: run.start, name: "Codex", output: JSON.stringify(run.request, null, 2) },
  ...run.files.map((file) => ({
    kind: "file" as const,
    time: file.time,
    name: file.path,
    output: file.content,
    focus: file.path === "flows/purchase.md" ? "receive" : undefined,
  })),
  ...run.operations.map((operation) => ({
    kind: "call" as const,
    time: operation.time,
    name: [operation.command, ...operation.parameters].join(" "),
    output: JSON.stringify(operation.result, null, 2),
    focus:
      operation.command === "read_stock"
        ? "inventory"
        : operation.command === "get_purchase_order"
          ? "review"
          : "receive",
    operation,
  })),
  {
    kind: "reply",
    time: run.reply.savedAt,
    name: "Codex",
    output: run.reply.text,
    focus: "inventory",
  },
];

// Offline copies keep the interactive log embedded and link to the hosted video.
const video = new URL("assets/codex-receiving.mp4", homepage);
const receipt = run.reply.receipt;
const lastFrame = frames.length - 1;
const submitted = frames.findIndex((frame) => frame.operation?.command === "create_receipt");
const checkedOrder = frames.findIndex((frame) => frame.operation?.command === "get_purchase_order");
const firstSearch = frames.findIndex((frame) => frame.operation?.command === "find");

export function CodexReplay({ language, flow, inspecting, onInspect }: ReplayProps) {
  const labels = language === "zh" ? zh : en;
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const frame = frames[position];
  const caption = labels.steps[position];
  const finished = position === lastFrame;
  const completed = new Set<string>();
  const neighbors = new Set<string>();
  if (position >= checkedOrder) {
    completed.add("request");
    completed.add("review");
    completed.add("contract");
  }
  if (position >= submitted) completed.add("receive");
  if (frame?.operation?.command === "find" && position !== firstSearch) {
    neighbors.add("direct");
    neighbors.add("contract");
    neighbors.add("inventory");
  }

  useEffect(() => {
    if (!playing || inspecting) return;
    const timer = window.setTimeout(() => {
      setPosition(position + 1);
      if (position + 1 === lastFrame) setPlaying(false);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [playing, inspecting, position]);

  function seek(index: number) {
    setPlaying(false);
    setPosition(index);
  }

  if (!frame || !caption) return null;
  return (
    <div className="receive-width receive-workspace codex-run">
      <div className="run-intro">
        <div>
          <small>{labels.prompt}</small>
          <p>{language === "zh" ? run.request.message : en.translation}</p>
        </div>
        <a href={video.href} target="_blank" rel="noreferrer">
          {labels.video}
          <ExternalLink size={14} />
        </a>
        <button
          type="button"
          onClick={() => download("codex-run.json", JSON.stringify(run, null, 2))}
        >
          <Download size={15} />
          {labels.download}
        </button>
      </div>
      <PurchaseMap
        language={language}
        flow={flow}
        focus={frame.focus}
        completed={completed}
        neighbors={neighbors}
        onInspect={(step) => {
          if (step === "guide") seek(1);
          else onInspect(step);
        }}
      />
      <section className="receive-panel run-guide">
        <div className="run-controls">
          <button
            type="button"
            className="receive-primary"
            onClick={() => {
              if (finished) setPosition(0);
              setPlaying(!playing);
            }}
          >
            {playing ? (
              <Pause size={15} />
            ) : finished ? (
              <RotateCcw size={15} />
            ) : (
              <Play size={15} />
            )}
            {playing ? labels.pause : finished ? labels.restart : labels.play}
          </button>
          <button
            type="button"
            disabled={!position}
            aria-label={labels.previous}
            onClick={() => seek(position - 1)}
          >
            <ChevronLeft size={19} />
          </button>
          <button
            type="button"
            disabled={finished}
            aria-label={labels.next}
            onClick={() => seek(position + 1)}
          >
            <ChevronRight size={19} />
          </button>
          <label className="run-jump">
            <span aria-hidden="true">
              {position + 1} / {frames.length}
            </span>
            <ChevronDown size={15} />
            <select
              aria-label={labels.choose}
              value={position}
              onChange={(event) => seek(Number(event.target.value))}
            >
              {labels.steps.map((step, index) => (
                <option key={step.title} value={index}>
                  {index + 1} / {frames.length} · {step.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="run-track">
          {labels.steps.map((step, index) => (
            <button
              type="button"
              key={step.title}
              aria-label={step.title}
              title={step.title}
              aria-current={position === index ? "step" : undefined}
              data-past={index < position}
              onClick={() => seek(index)}
            />
          ))}
        </div>
        <div aria-live="polite">
          <h2>{caption.title}</h2>
          <p>{caption.body}</p>
        </div>
        {position === firstSearch && (
          <CompareSearch language={language} onEdit={() => setPlaying(false)} />
        )}
        {position >= submitted && (
          <div className="receive-values receive-ledger">
            <span>
              {language === "zh" ? "入库前" : "Before"}
              <b>{receipt.before}</b>
            </span>
            <span>
              {receipt.receiptId}
              <b>+{receipt.boxes}</b>
            </span>
            <span>
              {language === "zh" ? "入库后" : "After"}
              <b>{receipt.after}</b>
            </span>
          </div>
        )}
      </section>
      <section className="receive-panel run-evidence">
        <header>
          <Terminal size={17} />
          <h2>{labels[frame.kind]}</h2>
          <time dateTime={frame.time}>{frame.time.slice(11, -1)} UTC</time>
        </header>
        <code>{frame.name}</code>
        <pre key={frame.time} lang="zh-CN">
          {frame.output}
        </pre>
        {finished && (
          <button
            type="button"
            onClick={() => download(`${receipt.orderId}.json`, JSON.stringify(receipt, null, 2))}
          >
            <Download size={14} />
            {labels.receipt} · {receipt.receiptId}
          </button>
        )}
      </section>
      <p className="receive-foot">{labels.note}</p>
    </div>
  );
}

// Look up the original Chinese phrase in today's workflow without running any warehouse action.
const chineseFlow = receivingFlow("zh");

function CompareSearch({ language, onEdit }: { language: Language; onEdit: () => void }) {
  const labels = language === "zh" ? zh : en;
  const searchId = useId();
  const [query, setQuery] = useState(run.operations[0]?.parameters[0] ?? "");
  const matches = query.trim() ? getAgentContext(chineseFlow, { query }).steps : [];
  return (
    <div className="run-compare">
      <label htmlFor={searchId}>{labels.compare}</label>
      <input
        id={searchId}
        type="search"
        value={query}
        onFocus={onEdit}
        onChange={(event) => setQuery(event.target.value)}
      />
      <output htmlFor={searchId}>
        {matches.map((step) => `${step.label} · ${step.id}`).join(", ") || labels.empty}
      </output>
    </div>
  );
}
