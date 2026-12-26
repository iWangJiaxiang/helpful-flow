import * as Dialog from "@radix-ui/react-dialog";
import { Check, Copy, Download, X } from "lucide-react";
import { type ReactNode, useState } from "react";
import { type CompiledFlow, type FlowModule, serializeFlow } from "../../src/dsl.js";
import { download, reactExample, readStyle } from "./files.js";

export function StudioDialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="studio-backdrop" />
        <Dialog.Content className="studio-modal" aria-describedby={undefined}>
          <header>
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Close aria-label="关闭">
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
      setError(reason instanceof Error ? reason.message : "模块组合失败。");
    }
  }

  return (
    <StudioDialog title="模块 ID 已存在" onClose={onClose}>
      <form
        className="studio-form studio-conflict"
        onSubmit={(event) => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          submit(String(fields.get("alias")).trim(), false);
        }}
      >
        <p>
          当前流程已有「{group.id}」。可以为导入的 {group.steps.length} 个步骤使用新模块
          ID。原流程会保留在草稿列表里。
        </p>
        <label>
          新模块 ID
          <input
            name="alias"
            maxLength={limit}
            required
            defaultValue={suggestion}
            onChange={() => setError("")}
          />
        </label>
        <button type="submit" className="studio-solid">
          作为新模块导入
        </button>
        {canReplace && (
          <>
            <p>也可以更新同名模块。已有跨模块连线和默认步骤必须仍然有效。</p>
            <button type="button" className="studio-outline" onClick={() => submit(group.id, true)}>
              在新草稿中更新同名模块
            </button>
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </form>
    </StudioDialog>
  );
}

function CopyButton({ text }: { text: string }) {
  const [status, setStatus] = useState("复制");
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
        setStatus("请手动复制");
        return;
      }
    }
    setStatus("已复制");
    window.setTimeout(() => setStatus("复制"), 1600);
  }
  return (
    <button type="button" className="studio-solid" onClick={copy}>
      {status === "已复制" ? <Check size={15} /> : <Copy size={15} />}
      {status}
    </button>
  );
}

export function ExportCode({ flow, source }: { flow: CompiledFlow; source: string }) {
  const files = {
    弹窗组件: { name: "Workflow.tsx", code: reactExample(flow, false) },
    内嵌组件: { name: "Workflow.tsx", code: reactExample(flow, true) },
    "流程 JSON": { name: "workflow.flow.json", code: source },
    TypeScript: { name: "workflow.ts", code: serializeFlow(flow, "ts") },
    样式: { name: "workflow.appearance.json", code: JSON.stringify(readStyle(flow), null, 2) },
  };
  const [tab, setTab] = useState<keyof typeof files>("弹窗组件");
  const { name, code } = files[tab];
  return (
    <>
      <div className="studio-segment">
        {(Object.keys(files) as Array<keyof typeof files>).map((key) => (
          <button type="button" key={key} aria-pressed={key === tab} onClick={() => setTab(key)}>
            {key}
          </button>
        ))}
      </div>
      <pre>
        <code>{code}</code>
      </pre>
      <footer>
        <code>{name}</code>
        <button type="button" className="studio-outline" onClick={() => download(name, code)}>
          <Download size={15} />
          下载
        </button>
        <CopyButton key={tab} text={code} />
      </footer>
    </>
  );
}

export function Guide() {
  const install = "npm install helpful-flow";
  return (
    <article className="studio-guide">
      <h3>1　准备一张小图</h3>
      <p>
        从左上角下拉框新建流程、选择示例，或导入自己的
        .flow.json。点击节点试走路径。「当前」标记表示所在位置，箭头说明下一步，分支标签说明适用条件。试走只更新预览，实际默认位置在「内容」中设置。
      </p>
      <h3>2　分开维护内容与样式</h3>
      <p>
        在「内容」添加步骤，输入新模块 ID 可以创建模块。修改并应用后，下载单独的
        .module.json。把模块导入另一张图，在「下一步」添加连线。模块内用本地
        ID，模块之间用「模块:步骤」连接。同名时可以换新 ID 或在新草稿中更新原模块。省略 paths
        时模块内部依次连接，空数组表示并列。独立保存样式后，在另一张图中导入它就能复用。
      </p>
      <h3>3　接入 React 18.2 或 19</h3>
      <div className="studio-install">
        <code>{install}</code>
        <CopyButton text={install} />
      </div>
      <p>
        验证本地构建时也可安装 tgz。用「获取代码」下载弹窗或内嵌组件，放入项目并渲染 &lt;Workflow
        /&gt;。将 currentId 绑定至真实路由，用 navigate 对接前端路由，或使用原生链接。
      </p>
      <h3>4　校验和交付</h3>
      <p>
        下载流程 JSON 作为可编辑源文件。静态项目可用 TypeScript 导出。加载后台配置时使用
        RemoteHelpfulFlow。AI 生成的地址要由宿主核对，服务端仍需校验访问权限。
      </p>
      <pre>npx --no-install helpful-flow check workflow.flow.json</pre>
      <p>本工作台在浏览器中处理文件。刷新前请下载草稿。</p>
    </article>
  );
}
