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
import { computeLayout } from "./layout.js";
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
}

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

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
  const [sizes, setSizes] = useState(() => new Map<string, { width: number; height: number }>());
  const diagram = useMemo(
    () =>
      computeLayout({
        nodes: flow.nodes,
        edges: flow.edges,
        sizes,
        width,
        height,
        layout,
        edgeStyle,
        compact: density === "compact",
        spacious: Boolean(props.appearance?.skin) && width >= 920 && density !== "compact",
      }),
    [flow, sizes, width, height, layout, edgeStyle, density, props.appearance?.skin],
  );
  const view = diagram ? "diagram" : "list";
  const byId = useMemo(() => new Map(flow.nodes.map((node) => [node.id, node])), [flow]);

  useBrowserLayoutEffect(() => {
    const frame = viewport.current;
    if (!frame) return;
    const inline = frame.closest<HTMLElement>("[data-helpful-flow=inline]");
    const resize = () => {
      let width = frame.clientWidth;
      let height = 0;
      if (layout === "wrap") {
        // Account for host padding, title, search and footer in the inline height budget.
        const style = getComputedStyle(frame);
        const siblings = inline ? inline.offsetHeight - frame.clientHeight : 0;
        width -= Math.ceil(parseFloat(style.paddingLeft) + parseFloat(style.paddingRight));
        height =
          (props.maxHeight ?? 360) -
          siblings -
          Math.ceil(parseFloat(style.paddingTop) + parseFloat(style.paddingBottom));
      }
      setBounds((previous) =>
        previous.width === width && previous.height === height ? previous : { width, height },
      );
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(frame);
    if (layout === "wrap" && inline) observer.observe(inline);
    return () => observer.disconnect();
  }, [viewport, layout, props.maxHeight]);

  // Measure the real content, including custom renderers, wrapped text and late-loading fonts.
  useBrowserLayoutEffect(() => {
    const frame = viewport.current;
    if (!frame || view !== "diagram" || !nodes.length) return;
    const boxes = frame.querySelectorAll<HTMLElement>("[data-flow-box], .helpful-flow-edge-label");
    function measure() {
      const next = new Map<string, { width: number; height: number }>();
      for (const box of boxes) {
        const id = box.dataset.flowBox;
        const key = id ? `node:${id}` : `label:${box.textContent}`;
        next.set(key, { width: box.offsetWidth, height: box.offsetHeight });
      }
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
  }, [viewport, view, nodes, flow.edges]);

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
