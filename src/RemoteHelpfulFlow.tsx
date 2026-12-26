"use client";

import { useEffect, useRef, useState } from "react";
import { type CompiledFlow, loadFlow } from "./dsl.js";
import { HelpfulFlow } from "./HelpfulFlow.js";
import type { HelpfulFlowProps } from "./types.js";

export interface RemoteHelpfulFlowProps
  extends Omit<HelpfulFlowProps, "nodes" | "edges" | "title"> {
  /** An application-owned URL serving a v1 .flow.json document. */
  src: string;
  /** When supplied, overrides the source title, including while loading. */
  title?: string;
  preload?: boolean;
  messages?: Partial<{ loading: string; error: string; retry: string }>;
  onLoadError?: (error: Error) => void;
}

type LoadResult =
  { src: string; flow: CompiledFlow; error?: never } | { src: string; error: Error; flow?: never };

export function RemoteHelpfulFlow({
  src,
  preload = false,
  defaultOpen = false,
  open,
  onOpenChange,
  onLoadError,
  messages,
  title,
  ...props
}: RemoteHelpfulFlowProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const visible = open ?? internalOpen;
  const [lastResult, setLastResult] = useState<LoadResult>();
  const result = lastResult?.src === src ? lastResult : undefined;
  const shouldLoad = (preload || visible) && !result;
  const reportError = useRef(onLoadError);
  useEffect(() => {
    reportError.current = onLoadError;
  }, [onLoadError]);

  useEffect(() => {
    if (!shouldLoad) return;
    const controller = new AbortController();
    const { signal } = controller;
    setLastResult(undefined);
    loadFlow(src, { signal }).then(
      (flow) => {
        if (!signal.aborted) setLastResult({ src, flow });
      },
      (cause: unknown) => {
        if (signal.aborted) return;
        const error = cause instanceof Error ? cause : new Error(String(cause));
        setLastResult({ src, error });
        reportError.current?.(error);
      },
    );
    return () => controller.abort();
  }, [src, shouldLoad]);

  const chinese = (props.locale ?? "zh-CN").toLowerCase().startsWith("zh");
  const loading = messages?.loading ?? (chinese ? "正在加载流程…" : "Loading workflow…");
  const failure = messages?.error ?? (chinese ? "流程加载失败" : "Could not load workflow");
  const retry = messages?.retry ?? (chinese ? "重新加载" : "Retry");
  const flow = result?.flow;
  const message = result?.error ? failure : loading;

  function retryFooter() {
    if (!result?.error) return null;
    return (
      <button type="button" className="helpful-flow-retry" onClick={() => setLastResult(undefined)}>
        {retry}
      </button>
    );
  }

  return (
    <HelpfulFlow
      key={src}
      {...flow}
      {...props}
      appearance={{ ...flow?.appearance, ...props.appearance }}
      theme={props.theme ?? props.appearance?.theme ?? flow?.theme}
      density={props.density ?? props.appearance?.density ?? flow?.density}
      edgeStyle={props.edgeStyle ?? props.appearance?.edgeStyle ?? flow?.edgeStyle}
      title={title ?? flow?.title ?? props.labels?.trigger ?? (chinese ? "业务流程" : "Workflow")}
      nodes={flow?.nodes ?? []}
      edges={flow?.edges ?? []}
      open={visible}
      onOpenChange={(next) => {
        if (open === undefined) setInternalOpen(next);
        onOpenChange?.(next);
      }}
      labels={
        flow
          ? props.labels
          : { ...props.labels, empty: message, noMatches: message, steps: () => "" }
      }
      renderFooter={flow ? props.renderFooter : retryFooter}
    />
  );
}
