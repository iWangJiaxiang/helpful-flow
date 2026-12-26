import {
  BookOpen,
  Braces,
  CheckCircle2,
  ChevronDown,
  CodeXml,
  Download,
  GitFork,
  List,
  Maximize2,
  Minus,
  Orbit,
  Paintbrush,
  Play,
  Plus,
  Scan,
  Upload,
  Workflow,
  X,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { version } from "../package.json";
import { compileAppearance, compileFlow, type FlowModule } from "../src/dsl.js";
import { HelpfulFlow, InlineHelpfulFlow, prepareFlow } from "../src/index.js";
import { AppearanceEditor } from "./studio/AppearanceEditor.js";
import { ContentEditor } from "./studio/ContentEditor.js";
import {
  download,
  examples,
  formatSource,
  maxSourceBytes,
  readStyle,
  type Source,
  withStyle,
} from "./studio/files.js";
import { ExportCode, Guide, ModuleConflict, StudioDialog } from "./studio/StudioDialog.js";
import { asModularFlow } from "./studio/structure.js";
import "./workbench.css";

const tabs = [
  { name: "样式", Icon: Paintbrush },
  { name: "内容", Icon: Workflow },
  { name: "JSON", Icon: Braces },
] as const;

function parseSource(source: string) {
  try {
    const flow = compileFlow(source);
    const document: Source = JSON.parse(source.replace(/^\uFEFF/, ""));
    return { flow, document };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "无法解析配置" };
  }
}

function Brand() {
  return (
    <div className="studio-brand">
      <h1>
        HelpfulFlow<span> Studio</span>
      </h1>
      <span>v{version}</span>
    </div>
  );
}

export function HelpfulFlowStudio() {
  const [drafts, setDrafts] = useState(() =>
    examples.map((example) => ({ ...example, original: example.source })),
  );
  const [active, setActive] = useState(0);
  const [tab, setTab] = useState<(typeof tabs)[number]["name"]>("样式");
  const [dialog, setDialog] = useState<"接入指南" | "获取代码" | "编辑 JSON" | "新建流程" | null>(
    null,
  );
  const [incoming, setIncoming] = useState<FlowModule>();
  const [selection, setSelection] = useState<string>();
  const [zoom, setZoom] = useState(100);
  const [list, setList] = useState(false);
  const [fit, setFit] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const source = drafts[active]?.source ?? "";
  const result = useMemo(() => parseSource(source), [source]);
  const { flow, document } = result;
  const appearance = flow && readStyle(flow);
  const graph = flow && prepareFlow(flow.nodes, flow.edges);
  const currentId = selection ?? flow?.currentId;
  // Pasted and uploaded routes must never become live links inside the workbench.
  const previewNodes = useMemo(
    () => flow?.nodes.map((node) => ({ ...node, href: undefined })),
    [flow],
  );

  function switchDraft(index: number) {
    setActive(index);
    setSelection(undefined);
    setZoom(100);
    setList(false);
    setFit(false);
    setError("");
  }

  function addDraft(name: string, source: string) {
    setDrafts((previous) => [
      ...previous,
      { id: `draft-${previous.length}`, name, source, original: source },
    ]);
    switchDraft(drafts.length);
  }

  function editSource(text: string) {
    setDrafts((previous) =>
      previous.map((draft, index) => (index === active ? { ...draft, source: text } : draft)),
    );
    setError("");
  }

  function apply(document: Source) {
    const text = formatSource(document);
    try {
      compileFlow(text);
      editSource(text);
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "无法保存配置。");
      return false;
    }
  }

  function importModule(group: FlowModule, replace = false) {
    if (!document || !flow) throw new Error("请先修正当前流程，再添加模块。");
    const base = !replace && "modules" in document ? document : asModularFlow(document, flow);
    if (base.modules.some((item) => item.steps.some((step) => step.id.length > 62))) {
      throw new Error("当前图中的步骤 ID 超过 62 个字符，请缩短后再组合模块。");
    }
    const conflict = base.modules.some((item) => item.id === group.id);
    if (conflict && !replace) {
      if (incoming) throw new Error("该模块 ID 已存在，请换一个新的 ID。");
      setError("");
      setIncoming(group);
      return;
    }

    const modules = replace
      ? base.modules.map((item) => (item.id === group.id ? group : item))
      : [...base.modules, group];
    const combined = formatSource({ ...base, modules });
    // Validate currentId and every cross-module route before adding a new draft.
    compileFlow(combined);
    const action = replace ? "更新" : "组合";
    addDraft(`${base.title} · ${action} ${drafts.length + 1}`, combined);
    setIncoming(undefined);
    setTab("内容");
  }

  async function openFile(file: File) {
    if (file.size > maxSourceBytes) {
      setError("文件不能超过 256 KiB。");
      return;
    }
    try {
      const text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
      if (file.name.endsWith(".appearance.json")) {
        if (!document) throw new Error("请先修正当前流程，再导入样式。");
        apply(withStyle(document, compileAppearance(text)));
        setTab("样式");
        return;
      }
      if (file.name.endsWith(".module.json")) {
        const group: FlowModule = JSON.parse(text);
        compileFlow({ version: 1, title: "Module", modules: [group] });
        importModule(group);
        return;
      }
      const imported = parseSource(text);
      addDraft(imported.flow?.title ?? file.name, text);
      setTab(imported.flow ? "样式" : "JSON");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "文件读取失败，请检查编码。");
    }
  }

  const editor = (
    <div className="studio-source">
      <textarea
        aria-label="workflow.flow.json"
        spellCheck={false}
        autoComplete="off"
        value={source}
        onChange={(event) => {
          editSource(event.target.value);
          setSelection(undefined);
          setFit(false);
          setList(false);
        }}
      />
      {result.error ? (
        <code role="alert">{result.error}</code>
      ) : (
        <span role="status">
          <CheckCircle2 size={15} />
          校验通过
        </span>
      )}
      <footer className="studio-actions">
        {dialog !== "编辑 JSON" && (
          <button type="button" onClick={() => setDialog("编辑 JSON")}>
            <Maximize2 size={15} />
            放大编辑
          </button>
        )}
        <button type="button" onClick={() => download("workflow.flow.json", source)}>
          <Download size={15} />
          保存源文件
        </button>
      </footer>
    </div>
  );

  return (
    <main className="flow-studio" lang="zh-CN">
      <header className="studio-top">
        <Brand />
        <nav aria-label="工作台工具">
          <button type="button" aria-label="接入指南" onClick={() => setDialog("接入指南")}>
            <BookOpen size={17} />
            <span>接入指南</span>
          </button>
          <span className="studio-rule" />
          <input
            ref={input}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file) void openFile(file);
              event.currentTarget.value = "";
            }}
          />
          <button
            type="button"
            className="studio-outline"
            aria-label="导入文件"
            title="导入 .flow.json、.module.json 或 .appearance.json"
            onClick={() => input.current?.click()}
          >
            <Upload size={16} />
            <span>导入</span>
          </button>
          <button
            type="button"
            className="studio-solid"
            aria-label="获取代码"
            disabled={!flow}
            onClick={() => setDialog("获取代码")}
          >
            <CodeXml size={17} />
            <span>获取代码</span>
          </button>
        </nav>
      </header>
      <section
        className="studio-stage"
        aria-label="实时预览"
        data-mode={appearance?.theme ?? "system"}
        data-grid={appearance?.grid ?? appearance?.skin !== "minimal"}
      >
        <div className="studio-stage-top">
          <div className="studio-example">
            <label>
              <span title={flow?.title ?? drafts[active]?.name}>
                {flow?.title ?? drafts[active]?.name}
              </span>
              <ChevronDown size={19} />
              <select
                aria-label="选择流程"
                value={active}
                onChange={(event) => {
                  if (event.target.value === "new") setDialog("新建流程");
                  else switchDraft(Number(event.target.value));
                }}
              >
                {drafts.map((draft, index) => (
                  <option value={index} key={draft.id}>
                    {draft.name}
                  </option>
                ))}
                <option value="new">＋ 新建流程…</option>
              </select>
            </label>
            {graph && (
              <p>
                <Orbit size={14} />
                {graph.nodes.length} 个步骤
                <i />
                <GitFork size={14} />
                {graph.edges.length} 条连线
              </p>
            )}
          </div>
          {flow && (
            <HelpfulFlow
              key={active}
              {...flow}
              nodes={previewNodes ?? []}
              currentId={currentId}
              onSelect={(node) => setSelection(node.id)}
              openOnHover={false}
              hotkey="k"
              trigger={
                <button type="button" className="studio-preview">
                  <Play size={15} />
                  弹窗预览<kbd>⌘ K</kbd>
                </button>
              }
            />
          )}
        </div>
        <div className="studio-stage-body">
          {flow && previewNodes ? (
            <InlineHelpfulFlow
              key={active}
              {...flow}
              nodes={previewNodes}
              currentId={currentId}
              onSelect={(node) => setSelection(node.id)}
              searchable={false}
              showHeader={false}
              renderFooter={() => null}
              styles={{ canvas: { zoom: zoom / 100 } }}
              layout={list ? "list" : fit ? "auto" : flow.layout}
            />
          ) : (
            <div className="studio-invalid">
              <Braces size={32} />
              <h2>配置需要修改</h2>
              <code>{result.error}</code>
              <button
                type="button"
                className="studio-outline"
                onClick={() => setDialog("编辑 JSON")}
              >
                编辑 JSON
              </button>
            </div>
          )}
        </div>
        <div className="studio-stage-bottom">
          <div className="studio-zoom">
            <button
              type="button"
              aria-label="缩小"
              disabled={zoom <= 50}
              onClick={() => setZoom(zoom - 10)}
            >
              <Minus size={16} />
            </button>
            <button
              type="button"
              title="原始尺寸"
              aria-label={`${zoom}% · 恢复原始尺寸`}
              onClick={() => setZoom(100)}
            >
              {zoom}%
            </button>
            <button
              type="button"
              aria-label="放大"
              disabled={zoom >= 160}
              onClick={() => setZoom(zoom + 10)}
            >
              <Plus size={16} />
            </button>
            <span className="studio-rule" />
            <button
              type="button"
              aria-label="适应画布"
              title="适应画布"
              onClick={() => {
                setZoom(100);
                setList(false);
                setFit(true);
              }}
            >
              <Scan size={17} />
            </button>
          </div>
          {flow && flow.layout !== "list" && graph?.edges.length ? (
            <div className="studio-views">
              <button
                type="button"
                aria-label="流程图"
                title="流程图"
                aria-pressed={!list}
                onClick={() => setList(false)}
              >
                <Workflow size={17} />
              </button>
              <button
                type="button"
                aria-label="列表"
                title="列表"
                aria-pressed={list}
                onClick={() => setList(true)}
              >
                <List size={18} />
              </button>
            </div>
          ) : null}
        </div>
      </section>
      <aside className="studio-inspector">
        <h2 className="helpful-flow-sr">流程编辑器</h2>
        <nav aria-label="编辑面板">
          {tabs.map(({ name, Icon }) => (
            <button
              type="button"
              key={name}
              aria-pressed={tab === name}
              onClick={() => setTab(name)}
            >
              <Icon size={16} />
              {name}
            </button>
          ))}
        </nav>
        {tab === "JSON" || !flow || !document || !appearance ? (
          editor
        ) : tab === "样式" ? (
          <AppearanceEditor
            appearance={appearance}
            layout={flow.layout ?? "auto"}
            onStyle={(value) => apply(withStyle(document, value))}
            onLayout={(layout) => {
              setFit(false);
              setList(false);
              apply({ ...document, layout });
            }}
            onReset={() => {
              const original = parseSource(drafts[active]?.original ?? "").flow;
              const defaults = original ? readStyle(original) : {};
              setFit(false);
              setList(false);
              apply(withStyle({ ...document, layout: original?.layout }, defaults));
            }}
          />
        ) : (
          <ContentEditor
            key={`${active}-${currentId}`}
            flow={flow}
            source={document}
            currentId={currentId}
            onSelect={setSelection}
            onSave={apply}
            onCreate={() => setDialog("新建流程")}
          />
        )}
      </aside>
      {error && (
        <div className="studio-error" role="alert">
          {error}
          <button type="button" aria-label="关闭提示" onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}
      {incoming && document && flow && (
        <ModuleConflict
          group={incoming}
          existing={asModularFlow(document, flow).modules}
          canReplace={"modules" in document}
          onImport={importModule}
          onClose={() => setIncoming(undefined)}
        />
      )}
      {dialog && (
        <StudioDialog title={dialog} onClose={() => setDialog(null)}>
          {dialog === "新建流程" ? (
            <form
              className="studio-form"
              onSubmit={(event) => {
                event.preventDefault();
                const fields = new FormData(event.currentTarget);
                const title = String(fields.get("title")).trim();
                const initial = {
                  version: 1,
                  title,
                  modules: [],
                  appearance: fields.has("inherit") ? appearance : { skin: "soft" },
                } satisfies Source;
                addDraft(title, JSON.stringify(initial, null, 2));
                setTab("内容");
                setDialog(null);
              }}
            >
              <label>
                流程名称
                <input
                  name="title"
                  required
                  pattern=".*\S.*"
                  maxLength={120}
                  placeholder="例如，发布第一篇文章"
                />
              </label>
              {appearance && (
                <label className="studio-setting">
                  沿用当前样式
                  <input type="checkbox" name="inherit" defaultChecked />
                </label>
              )}
              <button type="submit" className="studio-solid">
                创建空白流程
              </button>
            </form>
          ) : dialog === "接入指南" ? (
            <Guide />
          ) : dialog === "编辑 JSON" ? (
            editor
          ) : (
            flow && <ExportCode flow={flow} source={source} />
          )}
        </StudioDialog>
      )}
    </main>
  );
}
