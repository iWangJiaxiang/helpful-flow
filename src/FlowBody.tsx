import * as Dialog from "@radix-ui/react-dialog";
import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { FlowCanvas, revealNode } from "./FlowCanvas.js";
import { Glyph } from "./icons.js";
import { isUnavailable, matchesNode, prepareFlow } from "./model.js";
import type { PartProps } from "./styles.js";
import type { FlowLabels, FlowNode, HelpfulFlowProps } from "./types.js";

interface BodyProps<Data> extends HelpfulFlowProps<Data> {
  labels: FlowLabels;
  part: PartProps;
  close?: () => void;
  showHeader?: boolean;
  overflowAction?: ReactNode;
}

export function FlowBody<Data>(props: BodyProps<Data>) {
  const {
    nodes,
    edges,
    title,
    labels,
    part,
    currentId,
    layout = "auto",
    searchable = true,
    showViewToggle = true,
    filter = matchesNode,
    onQueryChange,
    close,
    showHeader = true,
  } = props;
  const flow = useMemo(() => prepareFlow(nodes, edges), [nodes, edges]);
  const [query, setQuery] = useState("");
  const [selection, setSelection] = useState<string>();
  const [previousStep, setPreviousStep] = useState(currentId);
  if (previousStep !== currentId) {
    // A route change from a second instance should also reset this instance's highlight.
    setPreviousStep(currentId);
    setSelection(undefined);
  }
  if (!searchable && query) {
    setQuery("");
    setSelection(undefined);
  }
  const [listMode, setListMode] = useState(false);
  const [overflowHeight, setOverflowHeight] = useState<number>();
  const constrained = layout === "wrap" && props.maxHeight != null;
  const overflow = constrained && overflowHeight != null;
  const compactNotice = overflow && overflowHeight < 96;
  const notice = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const viewportId = useId();

  const search = searchable ? query.trim() : "";
  const results = useMemo(
    () => (search ? flow.nodes.filter((node) => filter(node, search)) : flow.nodes),
    [filter, flow.nodes, search],
  );
  const enabled = results.filter((node) => !isUnavailable(node));
  const preferredId = selection ?? (search ? undefined : currentId);
  const selected = enabled.find((node) => node.id === preferredId) ?? enabled[0];
  const useList = listMode || layout === "list" || !flow.edges.length || Boolean(search);
  const canToggle = showViewToggle && layout !== "list" && flow.edges.length > 0 && !search;
  const inDialog = Boolean(close);
  useEffect(() => {
    if (inDialog && overflow) {
      notice.current?.querySelector("button")?.focus({ preventScroll: true });
    }
  }, [inDialog, overflow]);

  function updateQuery(value: string) {
    setQuery(value);
    setSelection(undefined);
    onQueryChange?.(value);
    viewport.current?.scrollTo(0, 0);
  }

  function activate(event: MouseEvent, node: FlowNode<Data>) {
    if (isUnavailable(node)) {
      event.preventDefault();
      return;
    }
    // Respect the browser's open-in-new-tab shortcuts for real links.
    if (node.href && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
    if (props.onSelect?.(node) === false) {
      event.preventDefault();
      return;
    }
    if (props.closeOnSelect !== false) close?.();
    if (node.href && props.navigate && node.target !== "_blank") {
      event.preventDefault();
      props.navigate(node.href, node);
    }
  }

  function handleKeyboard(event: KeyboardEvent<HTMLElement>) {
    if (event.defaultPrevented || event.nativeEvent.isComposing || event.keyCode === 229) return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const isInput = target === input.current;
    const isNode = target.matches("[data-helpful-flow=node]");
    if (!isInput && !isNode) return;
    // The search box may be inside a product form. Even an empty result set
    // must consume Enter so the browser does not submit that form.
    if (isInput && event.key === "Enter") event.preventDefault();
    if (!enabled.length || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const choices = viewport.current?.querySelectorAll<HTMLElement>(
      "[data-helpful-flow=node]:not(:disabled)",
    );
    if (!choices) return;
    const index = enabled.findIndex((node) => node.id === selected?.id);
    if (event.key === "Enter" && isInput) {
      choices[index]?.click();
      return;
    }
    if (
      isInput &&
      (event.key === "ArrowLeft" ||
        event.key === "ArrowRight" ||
        event.key === "Home" ||
        event.key === "End") &&
      query.length
    )
      return;
    let nextIndex: number;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowRight":
        nextIndex = (index + 1) % enabled.length;
        break;
      case "ArrowUp":
      case "ArrowLeft":
        nextIndex = (index + enabled.length - 1) % enabled.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = enabled.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    setSelection(enabled[nextIndex]?.id);
    const next = choices[nextIndex];
    if (next && viewport.current) revealNode(viewport.current, next);
    if (isNode) choices[nextIndex]?.focus({ preventScroll: true });
  }

  const defaultFooter = (
    <>
      <span className="helpful-flow-keys">
        <kbd>↑</kbd>
        <kbd>↓</kbd>
        {labels.move}
      </span>
      <span className="helpful-flow-keys">
        <kbd>↵</kbd>
        {labels.select}
      </span>
      {close && (
        <span className="helpful-flow-keys">
          <kbd>Esc</kbd>
          {labels.close}
        </span>
      )}
    </>
  );
  const footer = props.renderFooter
    ? props.renderFooter({
        activeNode: selected,
        query: search,
        count: results.length,
        defaultContent: defaultFooter,
      })
    : defaultFooter;

  const body = (
    <div className="helpful-flow-body" data-layout={layout}>
      {showHeader && (
        <header {...part("header")}>
          <span className="helpful-flow-mark">
            <Glyph name="diagram" size={21} />
          </span>
          {close ? (
            <Dialog.Title {...part("title")}>{title}</Dialog.Title>
          ) : (
            <h2 {...part("title")}>{title}</h2>
          )}
          <span className="helpful-flow-count">{labels.steps(results.length)}</span>
          <div {...part("tools")}>
            {canToggle && (
              <button
                className="helpful-flow-tool"
                type="button"
                aria-label={useList ? labels.diagram : labels.list}
                title={useList ? labels.diagram : labels.list}
                onClick={() => setListMode(!listMode)}
              >
                <Glyph name={useList ? "diagram" : "list"} size={19} />
              </button>
            )}
            {close && (
              <Dialog.Close {...part("close")} aria-label={labels.close}>
                <Glyph name="close" size={20} />
              </Dialog.Close>
            )}
          </div>
        </header>
      )}
      {searchable && (
        <div {...part("search")}>
          <Glyph name="search" size={19} />
          <input
            {...part("input")}
            ref={input}
            onKeyDown={handleKeyboard}
            value={query}
            placeholder={labels.search}
            aria-label={labels.search}
            aria-controls={viewportId}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => updateQuery(event.target.value)}
          />
          {query && (
            <button
              type="button"
              className="helpful-flow-tool"
              aria-label={labels.clear}
              onClick={() => {
                updateQuery("");
                input.current?.focus();
              }}
            >
              <Glyph name="close" size={16} />
            </button>
          )}
        </div>
      )}
      <div role="status" className="helpful-flow-sr">
        {labels.steps(results.length)} {selected?.label} {selected?.description}
      </div>
      <FlowCanvas
        {...props}
        density={props.density ?? props.appearance?.density}
        edgeStyle={props.edgeStyle ?? props.appearance?.edgeStyle}
        animateEdges={props.animateEdges ?? props.appearance?.animateEdges}
        nodes={results}
        flow={flow}
        layout={useList ? "list" : layout}
        onOverflowChange={constrained ? setOverflowHeight : undefined}
        viewport={viewport}
        viewportId={viewportId}
        selectedId={selected?.id}
        select={setSelection}
        activate={activate}
        onKeyDown={handleKeyboard}
        emptyMessage={search ? labels.noMatches : labels.empty}
      />
      {footer != null && <footer {...part("footer")}>{footer}</footer>}
    </div>
  );
  if (!constrained) return body;

  // Keep the measuring surface mounted so resizing or a late font can restore the diagram.
  return (
    <>
      <div className="helpful-flow-fit" data-fit={overflow ? "overflow" : "fit"}>
        {body}
      </div>
      {overflow && (
        <div ref={notice} className="helpful-flow-overflow" data-compact={compactNotice}>
          <span role="status" className={compactNotice ? "helpful-flow-sr" : undefined}>
            {labels.insufficientSpace}
          </span>
          {(search || listMode || (close && canToggle && !compactNotice)) && (
            <button
              type="button"
              onClick={() => {
                if (search) updateQuery("");
                setListMode(!useList);
              }}
            >
              {useList ? labels.diagram : labels.list}
            </button>
          )}
          {props.overflowAction}
          {close && (
            <button type="button" onClick={close}>
              {labels.close}
            </button>
          )}
        </div>
      )}
    </>
  );
}
