import {
  type MouseEvent,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { Glyph } from "./icons.js";
import { type BoxSizes, computeLayout, fitWrap } from "./layout.js";
import { isUnavailable } from "./model.js";
import type { PartProps } from "./styles.js";
import type { FlowEdge, FlowLabels, FlowNode, HelpfulFlowProps } from "./types.js";

interface CanvasProps<Data> extends HelpfulFlowProps<Data> {
  flow: { nodes: FlowNode<Data>[]; edges: FlowEdge[] };
  part: PartProps;
  labels: FlowLabels;
  viewport: RefObject<HTMLElement | null>;
  viewportId: string;
  selectedId?: string;
  emptyMessage: string;
  activate: (event: MouseEvent, node: FlowNode<Data>) => void;
  select: (id: string) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
  close?: () => void;
  onOverflowChange?: (availableHeight: number | undefined) => void;
}

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function verticalInsets(style: CSSStyleDeclaration) {
  return (
    parseFloat(style.paddingTop) +
    parseFloat(style.paddingBottom) +
    parseFloat(style.borderTopWidth) +
    parseFloat(style.borderBottomWidth)
  );
}

// Scrolling a nested map must never scroll the product page or an outer dialog.
export function revealNode(frame: HTMLElement, node: HTMLElement) {
  const bounds = frame.getBoundingClientRect();
  const box = node.getBoundingClientRect();
  const margin = 12;
  if (box.top < bounds.top || box.height > bounds.height) {
    frame.scrollTop += box.top - bounds.top - margin;
  } else if (box.bottom > bounds.bottom) {
    frame.scrollTop += box.bottom - bounds.bottom + margin;
  }
  if (box.left < bounds.left) {
    frame.scrollLeft += box.left - bounds.left - margin;
  } else if (box.right > bounds.right) {
    frame.scrollLeft += box.right - bounds.right + margin;
  }
}

export function FlowCanvas<Data>(props: CanvasProps<Data>) {
  const {
    viewport,
    viewportId,
    part,
    nodes,
    flow,
    labels,
    layout = "auto",
    selectedId,
    select,
    edgeStyle = "curve",
    activate,
    currentId,
    renderNode,
    density,
    emptyMessage,
    close,
  } = props;
  const marker = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [{ width, height }, setBounds] = useState({ width: 0, height: 0 });
  const [sizes, setSizes] = useState<BoxSizes>(() => new Map());
  const settings = useMemo(
    () => ({
      nodes: flow.nodes,
      edges: flow.edges,
      width,
      height,
      layout,
      edgeStyle,
      compact: density === "compact",
      spacious: Boolean(props.appearance?.skin) && width >= 920 && density !== "compact",
    }),
    [flow, width, height, layout, edgeStyle, density, props.appearance?.skin],
  );
  const [measured, setMeasured] = useState<{
    settings: typeof settings;
    diagram: ReturnType<typeof fitWrap>;
  }>();
  const diagram = useMemo(() => {
    if (measured?.settings === settings) return measured.diagram;
    return computeLayout({ ...settings, sizes });
  }, [measured, settings, sizes]);
  const view = diagram ? "diagram" : "list";
  const pending = layout === "wrap" && measured?.settings !== settings;
  const inDialog = Boolean(close);
  const byId = useMemo(() => new Map(flow.nodes.map((node) => [node.id, node])), [flow]);

  useBrowserLayoutEffect(() => {
    const frame = viewport.current;
    if (!frame) return;
    const body = frame.parentElement;
    const root = frame.closest<HTMLElement>(
      "[data-helpful-flow=inline], [data-helpful-flow=panel]",
    );
    if (!body || !root) return;
    const resize = () => {
      let width = frame.clientWidth;
      let height = 0;
      if (width > 0 && (layout === "wrap" || props.onOverflowChange)) {
        const frameStyle = getComputedStyle(frame);
        const outerSpace = verticalInsets(getComputedStyle(root));
        // Subtract both border boxes before rounding. Using clientHeight here
        // can make the available height oscillate by one pixel between layouts.
        const bodyHeight = parseFloat(getComputedStyle(body).height);
        const frameHeight = parseFloat(frameStyle.height);
        const reservedHeight = Math.ceil(
          bodyHeight - frameHeight + outerSpace + verticalInsets(frameStyle),
        );
        width -= Math.ceil(
          parseFloat(frameStyle.paddingLeft) + parseFloat(frameStyle.paddingRight),
        );
        const limit = (props.maxHeight ?? Infinity) - reservedHeight;
        const target = props.targetHeight ?? props.maxHeight ?? 360;
        height = Math.min(limit, target - (inDialog ? 0 : reservedHeight));
        if (!pending && props.onOverflowChange && props.maxHeight != null) {
          const available = props.maxHeight - outerSpace;
          const tooTall = bodyHeight > available;
          const scrolls =
            frame.scrollWidth > frame.clientWidth || frame.scrollHeight > frame.clientHeight;
          props.onOverflowChange(tooTall || scrolls ? available : undefined);
        }
      }
      setBounds((previous) =>
        previous.width === width && previous.height === height ? previous : { width, height },
      );
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(frame);
    if (layout === "wrap" || props.onOverflowChange) {
      observer.observe(body);
      observer.observe(root);
    }
    return () => observer.disconnect();
  }, [
    viewport,
    layout,
    props.maxHeight,
    props.targetHeight,
    inDialog,
    props.onOverflowChange,
    pending,
    diagram,
  ]);

  // Measure the real content, including custom renderers, wrapped text and late-loading fonts.
  useBrowserLayoutEffect(() => {
    const frame = viewport.current;
    if (!frame || view !== "diagram" || !nodes.length) return;
    const boxes = Array.from(
      frame.querySelectorAll<HTMLElement>("[data-flow-box], .helpful-flow-edge-label"),
    );
    function readSizes() {
      const next: BoxSizes = new Map();
      for (const box of boxes) {
        const id = box.dataset.flowBox;
        const key = id ? `node:${id}` : `label:${box.textContent}`;
        next.set(key, { width: box.offsetWidth, height: box.offsetHeight });
      }
      return next;
    }
    function measure() {
      if (layout === "wrap") {
        // Batch width changes before reading. Restore React's styles before paint,
        // including when the last candidate is not the selected one.
        const saved = boxes.map((box) => box.style.cssText);
        try {
          const diagram = fitWrap(settings, (stepWidth, labelWidth) => {
            for (const box of boxes) {
              if (box.dataset.flowBox) box.style.width = `${stepWidth}px`;
              else box.style.maxWidth = `${labelWidth}px`;
            }
            return readSizes();
          });
          const tooWide = diagram && diagram.width > settings.width;
          setMeasured({ settings, diagram: tooWide && !props.onOverflowChange ? null : diagram });
        } finally {
          boxes.forEach((box, index) => {
            box.style.cssText = saved[index] ?? "";
          });
        }
        return;
      }
      const next = readSizes();
      setSizes((previous) => {
        if (next.size !== previous.size) return next;
        for (const [key, size] of next) {
          const last = previous.get(key);
          if (last?.width !== size.width || last.height !== size.height) return next;
        }
        return previous;
      });
    }
    measure();
    const observer = new ResizeObserver(measure);
    for (const box of boxes) observer.observe(box);
    return () => observer.disconnect();
  }, [viewport, view, nodes, layout, settings, props.onOverflowChange]);

  useBrowserLayoutEffect(() => {
    if (!nodes.length || (diagram && !diagram.boxes.size)) return;
    const frame = viewport.current;
    const active = frame?.querySelector<HTMLElement>("[data-helpful-flow=node][data-active=true]");
    if (frame && active) revealNode(frame, active);
  }, [viewport, diagram, nodes, currentId]);

  function renderChoice(node: FlowNode<Data>, index: number) {
    const active = selectedId === node.id;
    const current = currentId === node.id;
    const disabled = isUnavailable(node);
    const state = disabled ? "lock" : (node.status ?? "open");
    const statusLabel = disabled ? labels.disabled : node.status && labels[node.status];
    const description = (disabled && node.disabledReason) || node.description;
    const incoming: string[] = [];
    const outgoing: string[] = [];
    const loops: string[] = [];
    for (const edge of flow.edges) {
      const condition = edge.label ? ` · ${edge.label}` : "";
      if (edge.source === node.id && edge.target === node.id) {
        loops.push((labels.loop ?? `${labels.to} ${node.label}`) + condition);
      } else if (edge.target === node.id) {
        incoming.push(byId.get(edge.source)?.label + condition);
      } else if (edge.source === node.id) {
        outgoing.push(byId.get(edge.target)?.label + condition);
      }
    }
    const from = incoming.length ? `${labels.from} ${incoming.join(" / ")}` : "";
    const relations = [from, ...loops].filter(Boolean).join(", ");
    const to = outgoing.length ? `${labels.to} ${outgoing.join(" / ")}` : "";
    const contextId = `${viewportId}-description-${index}`;
    const context = [statusLabel, diagram || renderNode ? relations : "", to]
      .filter(Boolean)
      .join(", ");
    const defaultContent = (
      <>
        <span
          {...part("icon")}
          data-numbered={node.icon == null && !node.symbol ? true : undefined}
          aria-hidden="true"
        >
          {node.icon ??
            (node.symbol ? (
              <Glyph name={node.symbol} />
            ) : (
              String(flow.nodes.indexOf(node) + 1).padStart(2, "0")
            ))}
        </span>
        <span className="helpful-flow-copy">
          <span {...part("label")}>{node.label}</span>
          {description && <span {...part("description")}>{description}</span>}
          {!diagram && relations && <span className="helpful-flow-from">{relations}</span>}
        </span>
        <span {...part("indicator")} title={statusLabel || undefined} aria-hidden="true">
          {current && <span className="helpful-flow-current">{labels.current}</span>}
          {(!current || state !== "open") && <Glyph name={state} size={16} />}
        </span>
      </>
    );
    const content = renderNode
      ? renderNode({ node, active, current, view, defaultContent })
      : defaultContent;
    const attributes = {
      ...part("node"),
      "data-active": active,
      "data-current": current,
      "data-single-row":
        layout === "wrap" && diagram && !description && !current && !renderNode ? true : undefined,
      "data-tone": node.tone,
      "data-status": state,
      "data-id": node.id,
      "aria-current": current ? ("step" as const) : undefined,
      "aria-describedby": context ? contextId : undefined,
      tabIndex: active ? 0 : -1,
      onFocus: () => select(node.id),
      onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
        if (
          !disabled &&
          !active &&
          event.pointerType === "mouse" &&
          !viewport.current?.contains(document.activeElement)
        ) {
          select(node.id);
        }
      },
      onKeyDown: props.onKeyDown,
      onClick: (event: MouseEvent) => activate(event, node),
    };
    return (
      <div key={node.id} data-flow-box={node.id} style={diagram?.boxes.get(node.id)}>
        {node.href && !disabled ? (
          <a
            {...attributes}
            href={node.href}
            target={node.target}
            rel={node.target === "_blank" ? "noopener noreferrer" : undefined}
          >
            {content}
          </a>
        ) : (
          <button {...attributes} type="button" disabled={disabled}>
            {content}
          </button>
        )}
        {context && (
          <span id={contextId} hidden>
            {context}
          </span>
        )}
      </div>
    );
  }

  return (
    <section
      {...part("viewport")}
      ref={viewport}
      id={viewportId}
      data-view={view}
      data-fallback={(layout === "auto" || layout === "wrap") && !diagram ? true : undefined}
      aria-label={close ? props.title : undefined}
      onPointerUp={(event) => {
        if (event.button !== 0) return;
        if (
          event.target === event.currentTarget ||
          (event.target instanceof Element && event.target.matches("[data-helpful-flow=canvas]"))
        )
          close?.();
      }}
    >
      {!nodes.length && (
        <p {...part("empty")} role="status">
          {emptyMessage}
        </p>
      )}
      {nodes.length > 0 && (
        <div
          {...part("canvas")}
          style={{
            ...part("canvas").style,
            width: diagram?.width,
            height: diagram?.height,
          }}
        >
          {diagram && (
            <svg
              aria-hidden="true"
              className="helpful-flow-links"
              width={diagram.width}
              height={diagram.height}
            >
              <defs>
                {["edge", "accent-line"].map((color) => (
                  <marker
                    key={color}
                    id={`${marker}-${color}`}
                    markerWidth="8"
                    markerHeight="8"
                    refX="7"
                    refY="4"
                    orient="auto"
                    markerUnits="userSpaceOnUse"
                  >
                    <path fill={`var(--helpful-flow-${color})`} d="M0 0 8 4 0 8 2 4Z" />
                  </marker>
                ))}
              </defs>
              {diagram.routes.map(({ edge, name, path }) => {
                if (!edge) return null;
                const active = edge.source === selectedId;
                return (
                  <path
                    key={name}
                    {...part("edge")}
                    data-active={active}
                    data-dashed={edge.dashed || undefined}
                    data-animated={props.animateEdges || undefined}
                    markerEnd={`url(#${marker}-${active ? "accent-line" : "edge"})`}
                    d={path}
                  />
                );
              })}
            </svg>
          )}
          {diagram?.routes.map(({ edge, name, x, y }) =>
            edge?.label && x != null && y != null ? (
              <span
                key={name}
                aria-hidden="true"
                className="helpful-flow-edge-label"
                data-active={edge.source === selectedId}
                style={{ left: x, top: y, maxWidth: diagram.maxLabelWidth }}
              >
                {edge.label}
              </span>
            ) : null,
          )}
          {nodes.map(renderChoice)}
        </div>
      )}
    </section>
  );
}
