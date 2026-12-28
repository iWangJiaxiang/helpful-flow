import * as Dialog from "@radix-ui/react-dialog";
import { useCallback, useEffect, useRef, useState } from "react";
import { FlowBody } from "./FlowBody.js";
import { Glyph } from "./icons.js";
import { enUS, zhCN } from "./model.js";
import { createParts } from "./styles.js";
import type { HelpfulFlowProps } from "./types.js";

function focusInitialControl(element: HTMLElement) {
  const noticeButton = element.querySelector<HTMLButtonElement>(".helpful-flow-overflow button");
  if (noticeButton) {
    noticeButton.focus({ preventScroll: true });
    return;
  }
  const input = element.querySelector("input");
  const avoidTouchKeyboard = window.matchMedia("(pointer: coarse)").matches;
  (input && !avoidTouchKeyboard
    ? input
    : (element.querySelector<HTMLElement>("[data-helpful-flow=node][data-active=true]") ?? element)
  ).focus({ preventScroll: true });
}

export function HelpfulFlow<Data>(props: HelpfulFlowProps<Data>) {
  const {
    trigger,
    openOnHover = true,
    hoverDelay = 420,
    hotkey,
    onOpenChange,
    locale = "zh-CN",
    container,
    defaultOpen = false,
    open,
  } = props;
  const labels = { ...(locale.toLowerCase().startsWith("zh") ? zhCN : enUS), ...props.labels };
  const part = createParts(props);
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const visible = open ?? internalOpen;
  const panel = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const cancelHover = useCallback(() => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = undefined;
  }, []);

  const setVisible = useCallback(
    (next: boolean) => {
      cancelHover();
      if (open === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange, cancelHover],
  );

  useEffect(() => {
    if (!openOnHover || visible || trigger === false) cancelHover();
    return cancelHover;
  }, [cancelHover, openOnHover, visible, trigger]);

  // A lazy source may become ready after the dialog acquired focus.
  useEffect(() => {
    const element = panel.current;
    if (visible && props.nodes.length && element && document.activeElement === element) {
      focusInitialControl(element);
    }
  }, [visible, props.nodes]);

  useEffect(() => {
    if (hotkey?.length !== 1) return;
    function handleShortcut(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.altKey ||
        event.shiftKey ||
        !(event.ctrlKey || event.metaKey) ||
        event.key.toLowerCase() !== hotkey?.toLowerCase()
      )
        return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        !panel.current?.contains(target) &&
        (target.isContentEditable ||
          target.closest("input, textarea, select, [role='textbox'], [role='dialog']"))
      )
        return;
      event.preventDefault();
      setVisible(!visible);
    }
    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, [hotkey, setVisible, visible]);

  return (
    <Dialog.Root open={visible} onOpenChange={setVisible}>
      {trigger !== false && (
        <Dialog.Trigger
          {...part("trigger")}
          asChild={trigger !== undefined}
          aria-label={trigger ? undefined : labels.trigger}
          onPointerMove={(event) => {
            // Real mouse movement prevents a stationary cursor from reopening after Escape.
            if (
              !openOnHover ||
              visible ||
              event.pointerType !== "mouse" ||
              event.buttons ||
              hoverTimer.current !== undefined ||
              event.currentTarget.disabled
            )
              return;
            hoverTimer.current = window.setTimeout(() => setVisible(true), Math.max(0, hoverDelay));
          }}
          onPointerLeave={cancelHover}
          onPointerDown={cancelHover}
        >
          {trigger ?? (
            <>
              <Glyph name="diagram" size={16} />
              <span>{labels.trigger}</span>
            </>
          )}
        </Dialog.Trigger>
      )}
      <Dialog.Portal container={container}>
        <Dialog.Overlay {...part("overlay")} />
        <Dialog.Content
          {...part("panel")}
          ref={panel}
          lang={locale}
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            const element = panel.current;
            if (!element) return;
            event.preventDefault();
            const focused = document.activeElement;
            previousFocus.current =
              focused instanceof HTMLElement && focused !== document.body ? focused : null;
            focusInitialControl(element);
          }}
          onCloseAutoFocus={(event) => {
            // Hover and keyboard shortcuts can open the dialog from another control.
            if (previousFocus.current?.isConnected) {
              event.preventDefault();
              previousFocus.current.focus({ preventScroll: true });
            }
          }}
        >
          <FlowBody {...props} labels={labels} part={part} close={() => setVisible(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
