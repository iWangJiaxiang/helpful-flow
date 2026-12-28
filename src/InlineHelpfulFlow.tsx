"use client";

import { FlowBody } from "./FlowBody.js";
import { HelpfulFlow } from "./HelpfulFlow.js";
import { enUS, zhCN } from "./model.js";
import { createParts } from "./styles.js";
import type { InlineHelpfulFlowProps } from "./types.js";

/** An embedded flow. The host owns currentId, selection and navigation. */
export function InlineHelpfulFlow<Data>(props: InlineHelpfulFlowProps<Data>) {
  const { locale = "zh-CN", showHeader = true, maxHeight, ...dialogProps } = props;
  const labels = { ...(locale.toLowerCase().startsWith("zh") ? zhCN : enUS), ...props.labels };
  const part = createParts(props);
  return (
    <section {...part("inline")} lang={locale} aria-label={props.title}>
      <FlowBody
        {...props}
        showHeader={showHeader}
        labels={labels}
        part={part}
        overflowAction={
          maxHeight != null && (
            <HelpfulFlow
              {...dialogProps}
              locale={locale}
              openOnHover={false}
              trigger={<button type="button">{labels.openFull}</button>}
            />
          )
        }
      />
    </section>
  );
}
