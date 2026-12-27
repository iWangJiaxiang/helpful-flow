import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  ClipboardCheck,
  FileCode2,
  FilePlus2,
  FileSignature,
  Languages,
  ListTree,
  PackageCheck,
  RotateCcw,
  Send,
  ShoppingCart,
  Store,
  UserRound,
  Warehouse as WarehouseIcon,
  Workflow,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type AgentContext, getAgentContext, serializeAgentGuide } from "../../src/agent.js";
import { InlineHelpfulFlow } from "../../src/index.js";
import type { Language } from "../language.js";
import { checkRoute, matchRequest, type RequestMatch, receivingFlow, tools } from "./agent.js";
import en from "./en.json";
import {
  createWarehouse,
  type Order,
  orders,
  type Purchase,
  type Receipt,
  type ReceiptDraft,
} from "./warehouse.js";
import zh from "./zh.json";
import "./purchase.css";

type Phase =
  | "idle"
  | "matched"
  | "relations"
  | "verified"
  | "draft"
  | "done"
  | "choose"
  | "lookup"
  | "unknown"
  | "cancelled"
  | "notFound"
  | "duplicate"
  | "mismatch"
  | "pending"
  | "unsigned"
  | "noRoute";

interface Call {
  name: string;
  input: object;
  result: unknown;
}

interface DemoProps {
  language: Language;
  onLanguageChange?: () => void;
  onClose?: () => void;
}

const icons: Record<string, typeof Bot> = {
  request: FilePlus2,
  review: ClipboardCheck,
  direct: ShoppingCart,
  contract: FileSignature,
  receive: PackageCheck,
  inventory: WarehouseIcon,
};

function sample(order: Order, labels: typeof en) {
  return order.id + labels.prompt.replace("{count}", String(order.boxes));
}

export function PurchaseDemo(props: DemoProps) {
  const [session, setSession] = useState(0);
  return <ReceivingSession {...props} key={session} onReset={() => setSession(session + 1)} />;
}

function ReceivingSession({
  language,
  onLanguageChange,
  onClose,
  onReset,
}: DemoProps & { onReset: () => void }) {
  const labels = language === "zh" ? zh : en;
  const flow = useMemo(() => receivingFlow(language), [language]);
  const context = useMemo(() => getAgentContext(flow, { tools }), [flow]);
  const review = useMemo(() => getAgentContext(flow, { id: "review", tools }), [flow]);
  const step = (id: string) => context.steps.find((item) => item.id === id);
  const [warehouse] = useState(createWarehouse);
  const [message, setMessage] = useState(() => sample(orders[0], labels));
  const [phase, setPhase] = useState<Phase>("idle");
  const [request, setRequest] = useState<RequestMatch>();
  const [order, setOrder] = useState<Purchase>();
  const [draft, setDraft] = useState<ReceiptDraft>();
  const [receipt, setReceipt] = useState<Receipt>();
  const [calls, setCalls] = useState<Call[]>([]);
  const [inspector, setInspector] = useState<string>();
  const system = useRef<HTMLElement>(null);
  const prompt = useRef<HTMLTextAreaElement>(null);
  const running = phase === "matched" || phase === "relations" || phase === "verified";
  const busy = running || phase === "draft";
  const issue = ["noRoute", "pending", "unsigned", "duplicate", "notFound", "mismatch"].includes(
    phase,
  );

  const record = useCallback((name: string, input: object, result: unknown) => {
    setCalls((previous) => [...previous, { name, input, result }]);
  }, []);

  function start(text: string) {
    const match = matchRequest(text, flow);
    setCalls([]);
    setOrder(undefined);
    setReceipt(undefined);
    setRequest(match);
    setDraft(undefined);
    if (!match) {
      setPhase("unknown");
      return;
    }
    record("getAgentContext", { query: match.query }, match.context);
    setPhase("matched");
  }

  const advance = useCallback(() => {
    if (!request) return;
    if (phase === "matched") {
      record("getAgentContext", { id: "review" }, review);
      setPhase("relations");
      return;
    }
    const orderId = request.orderId;
    if (phase === "relations") {
      if (request.lookupOnly) return setPhase("lookup");
      if (!orderId) return setPhase("choose");
      const approval = review.steps[0];
      if (approval?.tool?.name !== "get_purchase_order") return setPhase("noRoute");
      const purchase = warehouse.get_purchase_order({ orderId });
      record("get_purchase_order", { orderId }, purchase);
      setOrder(purchase ?? undefined);
      setPhase(purchase ? checkRoute(purchase, approval, request) : "notFound");
      return;
    }
    if (phase === "verified" && orderId) {
      const inventory = context.steps.find((item) => item.id === "inventory");
      if (
        request.step.tool?.name !== "open_receipt" ||
        inventory?.tool?.name !== "read_stock" ||
        !request.step.downstream.some((item) => item.id === inventory.id)
      )
        return setPhase("noRoute");
      const result = warehouse.open_receipt({ orderId });
      record("open_receipt", { orderId }, result);
      if (result.error) return setPhase(result.error);
      setDraft(result);
      setPhase("draft");
    }
  }, [context, phase, record, request, review, warehouse]);

  // Reveal one real lookup at a time. Opening the inspector pauses the walkthrough.
  useEffect(() => {
    if (!running || inspector) return;
    const timer = window.setTimeout(advance, 1800);
    return () => window.clearTimeout(timer);
  }, [running, inspector, advance]);

  useEffect(() => {
    if (phase === "draft" || phase === "choose" || phase === "done") {
      system.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }, [phase]);

  function editPrompt(text: string) {
    setMessage(text);
    if (phase === "idle") return;
    setPhase("idle");
    setRequest(undefined);
    setReceipt(undefined);
    setDraft(undefined);
    setOrder(undefined);
    setCalls([]);
  }

  function chooseOrder(choice: Order) {
    if (phase === "choose") {
      const task = message
        .normalize("NFKC")
        .replace(/\bpo[- ]?\d+\b/gi, "")
        .trim();
      const updated = `${choice.id} ${task}`;
      setMessage(updated);
      start(updated);
      return;
    }
    editPrompt(sample(choice, labels));
    prompt.current?.focus();
  }

  function confirm(boxes: number) {
    if (!draft || phase !== "draft") return;
    const input = { orderId: draft.orderId, boxes };
    const result = warehouse.create_receipt(input);
    record("create_receipt", input, result);
    if ("error" in result) return setPhase(result.error);
    const stock = warehouse.read_stock({ sku: result.sku });
    record("read_stock", { sku: result.sku }, stock);
    setReceipt({ ...result, after: stock.available ?? result.after });
    setPhase("done");
  }

  const target = request && step(request.step.id);
  const neighbors = new Set<string>();
  if (target && (phase === "relations" || phase === "lookup" || phase === "choose")) {
    for (const item of [...target.upstream, ...target.downstream]) neighbors.add(item.id);
  }
  const branch = review.steps[0]?.downstream.find((item) => item.id === order?.route);
  const verified = order?.approved && phase !== "noRoute" && phase !== "unsigned";
  const focus =
    phase === "done"
      ? "inventory"
      : phase === "pending"
        ? "review"
        : phase === "verified"
          ? order?.route
          : target?.id;
  const completed = new Set<string>();
  if (order) completed.add("request");
  if (verified && branch) {
    completed.add("review");
    completed.add(branch.id);
  }
  if (receipt || order?.received) completed.add("receive");

  const progress = [
    {
      title: labels.match,
      text: target && request ? `“${request.query}” → ${target.label} · ${target.href}` : undefined,
    },
    {
      title: labels.relations,
      text:
        target && phase !== "matched"
          ? `${target.upstream.map((item) => item.label).join(` ${labels.or} `)} → ${target.label} → ${target.downstream.map((item) => item.label).join(", ")}`
          : undefined,
    },
    {
      title: labels.verify,
      text:
        order && branch && verified
          ? `${labels.approved} · ¥${order.amount.toLocaleString("en-US")} · ${branch.condition} → ${branch.label}${order.contract ? ` · ${order.contract}` : ""}`
          : undefined,
    },
    {
      title: labels.call,
      text:
        phase === "draft"
          ? `open_receipt · ${labels.waiting}`
          : receipt
            ? `create_receipt → read_stock · ${receipt.before} → ${receipt.after} ${labels.boxes}`
            : undefined,
    },
  ];
  const status =
    phase === "idle" || phase === "done" || phase === "draft" || running ? "" : labels[phase];
  return (
    <div className="receive-demo" lang={language}>
      <header className="receive-bar">
        <div className="receive-width">
          <span className="receive-brand">HelpfulFlow</span>
          <h1>{labels.title}</h1>
          <span className="receive-local">{labels.offline}</span>
          {onLanguageChange && (
            <button
              type="button"
              onClick={() => {
                const example = orders.find((entry) => message === sample(entry, labels));
                if (phase === "idle" && example) {
                  setMessage(sample(example, language === "zh" ? en : zh));
                }
                onLanguageChange();
              }}
              aria-label={language === "zh" ? "English" : "中文"}
            >
              <Languages size={16} />
              <span>{language === "zh" ? "English" : "中文"}</span>
            </button>
          )}
          <button type="button" onClick={onReset} aria-label={labels.reset} title={labels.reset}>
            <RotateCcw size={15} />
            <span>{labels.reset}</span>
          </button>
          {onClose && (
            <button type="button" onClick={onClose} aria-label={labels.close}>
              <X size={20} />
            </button>
          )}
        </div>
      </header>
      <div className="receive-width receive-workspace">
        <section className="receive-panel receive-map">
          <header>
            <h2>
              <Workflow size={18} />
              {labels.flow}
            </h2>
            <span className="receive-tip">{labels.footer}</span>
            <button type="button" onClick={() => setInspector("guide")}>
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
            onSelect={(node) => setInspector(node.id)}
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

        <section className="receive-panel receive-agent">
          <header>
            <h2>
              <UserRound size={18} />
              {labels.user}
            </h2>
          </header>
          <form
            className="receive-prompt"
            onSubmit={(event) => {
              event.preventDefault();
              start(message);
            }}
          >
            <textarea
              ref={prompt}
              rows={2}
              value={message}
              readOnly={busy}
              aria-label={labels.hint}
              placeholder={labels.hint}
              onChange={(event) => editPrompt(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (
                  event.key !== "Enter" ||
                  event.shiftKey ||
                  event.nativeEvent.isComposing ||
                  event.keyCode === 229
                )
                  return;
                event.preventDefault();
                if (!busy && message.trim()) event.currentTarget.form?.requestSubmit();
              }}
            />
            <button className="receive-primary" type="submit" disabled={busy || !message.trim()}>
              <Send size={15} />
              {labels.send}
            </button>
          </form>
          <header>
            <h2>
              <Bot size={20} />
              {labels.assistant}
            </h2>
            <span className="receive-tip">{labels.rules}</span>
            {running ? (
              <button type="button" onClick={advance}>
                {labels.next}
                <ChevronRight size={16} />
              </button>
            ) : (
              <button type="button" onClick={() => setInspector("log")} disabled={!calls.length}>
                <ListTree size={16} />
                {labels.logs}
                {calls.length > 0 && <code>{calls.length}</code>}
              </button>
            )}
          </header>
          <ol className="receive-progress" aria-live="polite">
            {progress.map((item, index) => {
              const waiting = phase === "draft" && index === 3;
              const active = waiting || (running && !item.text && progress[index - 1]?.text);
              return (
                <li key={item.title} data-filled={!!item.text} data-busy={!!active}>
                  <i>{item.text && !waiting ? <Check size={14} /> : index + 1}</i>
                  <div>
                    <strong>{item.title}</strong>
                    {item.text && <p>{item.text}</p>}
                    {index === 0 && phase === "idle" && <p>{labels.idle}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
          {status && (
            <p role="status" className="receive-note" data-warn={issue}>
              <CircleAlert size={16} />
              {status}
            </p>
          )}
        </section>

        <section ref={system} className="receive-panel receive-system" aria-live="polite">
          <header>
            <h2>
              <Store size={18} />
              {labels.system}
            </h2>
            <span className="receive-path">
              {receipt ? step("inventory")?.href : phase === "draft" ? draft?.path : "/orders"}
            </span>
          </header>
          {phase === "draft" && draft && order ? (
            <ReceiptForm
              labels={labels}
              order={order}
              draft={draft}
              initialQuantity={request?.quantity ?? ""}
              onConfirm={confirm}
              onCancel={() => setPhase("cancelled")}
            />
          ) : receipt && order ? (
            <div className="receive-sheet">
              <div className="receive-order receive-success">
                <CheckCircle2 size={27} />
                <div>
                  <h3>{labels.done}</h3>
                  <small>
                    {receipt.orderId} · {labels[order.product]} · {labels.warehouse}
                  </small>
                </div>
              </div>
              <div className="receive-values receive-ledger">
                <span>
                  {labels.before}
                  <b>{receipt.before}</b>
                </span>
                <ArrowRight size={20} />
                <span>
                  {labels.receivedCount}
                  <b>+{receipt.boxes}</b>
                </span>
                <ArrowRight size={20} />
                <span>
                  {labels.after}
                  <b>
                    {receipt.after} {labels.boxes}
                  </b>
                </span>
              </div>
              <div className="receive-number">
                {labels.receiptNo}
                <code>{receipt.receiptId}</code>
              </div>
              <div className="receive-actions">
                <button type="button" onClick={() => setInspector("log")}>
                  <ListTree size={16} />
                  {labels.logs}
                </button>
                <button
                  type="button"
                  className="receive-primary"
                  onClick={() =>
                    chooseOrder(
                      orders.find((item) => item.approved && !warehouse.receipts.has(item.id)) ??
                        orders[2],
                    )
                  }
                >
                  {labels.again}
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ) : (
            <div className="receive-sheet">
              <div className="receive-list-header">
                <h3>{labels.select}</h3>
                <small>{labels.orderHint}</small>
              </div>
              <div className="receive-orders">
                {orders.map((entry) => {
                  const received = warehouse.receipts.has(entry.id);
                  return (
                    <button
                      type="button"
                      key={entry.id}
                      onClick={() => chooseOrder(entry)}
                      disabled={running}
                      data-selected={request?.orderId === entry.id}
                      data-held={!entry.approved}
                    >
                      <span>
                        <code>{entry.id}</code>
                        <small>
                          {labels[entry.product]} · {entry.boxes} {labels.boxes}
                        </small>
                      </span>
                      <span className="receive-price">¥{entry.amount.toLocaleString("en-US")}</span>
                      <span className="receive-badge" data-received={received}>
                        {received ? labels.received : entry.approved ? labels.open : labels.held}
                      </span>
                      <ChevronRight size={15} />
                    </button>
                  );
                })}
              </div>
              <p className="receive-help">{labels.threshold}</p>
            </div>
          )}
        </section>
        <p className="receive-foot">{labels.dataHint}</p>
      </div>
      {inspector && (
        <Inspector
          inspector={inspector}
          calls={calls}
          context={context}
          language={language}
          onClose={() => setInspector(undefined)}
        />
      )}
    </div>
  );
}

interface ReceiptFormProps {
  labels: typeof en;
  order: Purchase;
  draft: ReceiptDraft;
  initialQuantity: string;
  onConfirm: (boxes: number) => void;
  onCancel: () => void;
}

function ReceiptForm({
  labels,
  order,
  draft,
  initialQuantity,
  onConfirm,
  onCancel,
}: ReceiptFormProps) {
  const [quantity, setQuantity] = useState(initialQuantity);
  return (
    <form
      className="receive-sheet"
      onSubmit={(event) => {
        event.preventDefault();
        onConfirm(Number(quantity));
      }}
    >
      <div className="receive-order">
        <PackageCheck size={25} />
        <div>
          <h3>{labels.form}</h3>
          <small>
            {order.id} · {labels[order.product]} · {labels.warehouse}
          </small>
        </div>
        <span className="receive-badge">{labels.draft}</span>
      </div>
      <div className="receive-values">
        <span>
          {labels.stock}
          <b>
            {draft.available} {labels.boxes}
          </b>
        </span>
        <span>
          {labels.expected}
          <b>
            {draft.expected} {labels.boxes}
          </b>
        </span>
      </div>
      <label className="receive-field">
        {labels.actual}
        <input
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          required
          value={quantity}
          onChange={(event) => setQuantity(event.currentTarget.value)}
        />
        {labels.boxes}
      </label>
      <p className="receive-help" role="status">
        {!quantity
          ? labels.needQuantity
          : Number(quantity) !== draft.expected
            ? labels.mismatch
            : labels.noWrite}
      </p>
      <div className="receive-actions">
        <button type="button" onClick={onCancel}>
          {labels.cancel}
        </button>
        <button
          type="submit"
          className="receive-primary"
          disabled={Number(quantity) !== draft.expected}
        >
          <Check size={17} />
          {labels.post}
        </button>
      </div>
    </form>
  );
}

interface InspectorProps {
  inspector: string;
  calls: Call[];
  context: AgentContext;
  language: Language;
  onClose: () => void;
}

function Inspector({ inspector, calls, context, language, onClose }: InspectorProps) {
  const [opener] = useState(() => document.activeElement);
  const labels = language === "zh" ? zh : en;
  const selected = context.steps.find((item) => item.id === inspector);
  const inspectorTitle =
    inspector === "log" ? labels.logs : inspector === "guide" ? labels.guide : selected?.label;

  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="receive-backdrop" />
        <Dialog.Content
          className="receive-demo receive-inspector"
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            if (opener instanceof HTMLElement && opener.isConnected) {
              event.preventDefault();
              opener.focus({ preventScroll: true });
            }
          }}
        >
          <header>
            <Dialog.Title>{inspectorTitle}</Dialog.Title>
            <Dialog.Close aria-label={labels.close}>
              <X size={18} />
            </Dialog.Close>
          </header>
          <div className="receive-log">
            {inspector === "log" ? (
              calls.map((call, index) => (
                <details
                  key={call.name + JSON.stringify(call.input)}
                  open={index === calls.length - 1}
                >
                  <summary>
                    <code>{String(index + 1).padStart(2, "0")}</code>
                    {call.name}
                  </summary>
                  <p>{labels.request}</p>
                  <pre>{JSON.stringify(call.input, null, 2)}</pre>
                  <p>{labels.response}</p>
                  <pre>{JSON.stringify(call.result, null, 2)}</pre>
                </details>
              ))
            ) : (
              <pre>
                {inspector === "guide"
                  ? serializeAgentGuide(context, language)
                  : JSON.stringify(selected, null, 2)}
              </pre>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
