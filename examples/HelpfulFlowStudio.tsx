import {
  BookOpen,
  Bot,
  Braces,
  CheckCircle2,
  ChevronDown,
  CodeXml,
  Download,
  GitFork,
  Languages,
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
import { type Language, languages } from "./language.js";
import { AppearanceEditor } from "./studio/AppearanceEditor.js";
import { ContentEditor } from "./studio/ContentEditor.js";
import {
  download,
  examplesFor,
  formatSource,
  maxSourceBytes,
  readStyle,
  type Source,
  withStyle,
} from "./studio/files.js";
import { explainError, StudioLanguage, translations } from "./studio/messages.js";
import {
  AgentGuide,
  ExportCode,
  Guide,
  ModuleConflict,
  StudioDialog,
} from "./studio/StudioDialog.js";
import { asModularFlow } from "./studio/structure.js";
import { useLanguage } from "./useLanguage.js";
import "./workbench.css";

const tabs = [
  { name: "appearance", Icon: Paintbrush },
  { name: "content", Icon: Workflow },
  { name: "json", Icon: Braces },
] as const;

function parseSource(source: string, language: Language) {
  try {
    const flow = compileFlow(source);
    const document: Source = JSON.parse(source.replace(/^\uFEFF/, ""));
    return { flow, document };
  } catch (error) {
    return { error: explainError(error, language, translations[language].parseError) };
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
  const { language, locale, switchLanguage } = useLanguage({
    en: "HelpfulFlow Studio · Workflow editor",
    zh: "HelpfulFlow Studio · 流程工作台",
  });
  const labels = translations[language];
  const otherLanguage = language === "zh" ? "en" : "zh";
  const [drafts, setDrafts] = useState(() => examplesFor(language));

  const [active, setActive] = useState(0);
  const [tab, setTab] = useState<(typeof tabs)[number]["name"]>("appearance");
  const [dialog, setDialog] = useState<"guide" | "agent" | "code" | "editJSON" | "newFlow" | null>(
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
  const result = useMemo(() => parseSource(source, language), [source, language]);
  const { flow, document } = result;
  const appearance = flow && readStyle(flow);
  const graph = flow && prepareFlow(flow.nodes, flow.edges);
  const currentId = selection ?? flow?.currentId;
  // Pasted and uploaded routes must never become live links inside the workbench.
  const previewNodes = useMemo(
    () => flow?.nodes.map((node) => ({ ...node, href: undefined })),
    [flow],
  );

  function changeLanguage() {
    // Only replace untouched built-in samples. User text and imported data stay in their original language.
    const samples = examplesFor(otherLanguage);
    setDrafts((previous) =>
      previous.map((draft) => {
        const sample = samples.find((item) => item.id === draft.id);
        if (!sample) return draft;
        if (draft.source === draft.original) return sample;
        if (draft.customContent) return { ...draft, name: sample.name };
        // Style changes do not change the wording. Carry them over to the translated sample.
        const { appearance, layout, targetHeight, maxHeight } = JSON.parse(draft.source);
        const translated = JSON.parse(sample.source);
        return {
          ...sample,
          source: formatSource({ ...translated, appearance, layout, targetHeight, maxHeight }),
        };
      }),
    );
    setError("");
    switchLanguage(otherLanguage);
  }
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
      { id: `draft-${previous.length}`, name, source, original: source, customContent: true },
    ]);
    switchDraft(drafts.length);
  }

  function editSource(text: string, styleOnly = false) {
    setDrafts((previous) =>
      previous.map((draft, index) =>
        index === active
          ? { ...draft, source: text, customContent: draft.customContent || !styleOnly }
          : draft,
      ),
    );
    setError("");
  }

  function apply(document: Source, styleOnly = false) {
    const text = formatSource(document);
    try {
      compileFlow(text);
      editSource(text, styleOnly);
      return true;
    } catch (reason) {
      setError(explainError(reason, language, labels.saveError));
      return false;
    }
  }

  function importModule(group: FlowModule, replace = false) {
    if (!document || !flow) throw new Error(labels.fixWorkflow);
    const base = !replace && "modules" in document ? document : asModularFlow(document, flow);
    if (base.modules.some((item) => item.steps.some((step) => step.id.length > 62))) {
      throw new Error(labels.longId);
    }
    const conflict = base.modules.some((item) => item.id === group.id);
    if (conflict && !replace) {
      if (incoming) throw new Error(labels.duplicate);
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
    const action = replace ? labels.update : labels.combine;
    addDraft(`${base.title} · ${action} ${drafts.length + 1}`, combined);
    setIncoming(undefined);
    setTab("content");
  }

  async function openFile(file: File) {
    if (file.size > maxSourceBytes) {
      setError(labels.tooLarge);
      return;
    }
    try {
      const text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
      if (file.name.endsWith(".appearance.json")) {
        if (!document) throw new Error(labels.fixStyle);
        apply(withStyle(document, compileAppearance(text)), true);
        setTab("appearance");
        return;
      }
      if (file.name.endsWith(".module.json")) {
        const group: FlowModule = JSON.parse(text);
        compileFlow({ version: 1, title: "Module", modules: [group] });
        importModule(group);
        return;
      }
      const imported = parseSource(text, language);
      addDraft(imported.flow?.title ?? file.name, text);
      setTab(imported.flow ? "appearance" : "json");
    } catch (reason) {
      setError(explainError(reason, language, labels.fileError));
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
          {labels.valid}
        </span>
      )}
      <footer className="studio-actions">
        {dialog !== "editJSON" && (
          <button type="button" onClick={() => setDialog("editJSON")}>
            <Maximize2 size={15} />
            {labels.expand}
          </button>
        )}
        <button type="button" onClick={() => download("workflow.flow.json", source)}>
          <Download size={15} />
          {labels.saveSource}
        </button>
      </footer>
    </div>
  );

  return (
    <StudioLanguage.Provider value={language}>
      <main className="flow-studio" lang={locale}>
        <header className="studio-top">
          <Brand />
          <nav aria-label={labels.tools}>
            <button
              type="button"
              className="studio-language"
              aria-label={languages[otherLanguage].name}
              lang={languages[otherLanguage].tag}
              title={languages[otherLanguage].name}
              onClick={changeLanguage}
            >
              <Languages size={17} />
              <span>{languages[otherLanguage].name}</span>
            </button>
            <button
              type="button"
              className="studio-guide-button"
              aria-label={labels.guide}
              onClick={() => setDialog("guide")}
            >
              <BookOpen size={17} />
              <span>{labels.guide}</span>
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
              aria-label={labels.openFile}
              title={labels.importTypes}
              onClick={() => input.current?.click()}
            >
              <Upload size={16} />
              <span>{labels.importLabel}</span>
            </button>
            <button
              type="button"
              className="studio-outline"
              aria-label={labels.agent}
              title={labels.agent}
              disabled={!flow}
              onClick={() => setDialog("agent")}
            >
              <Bot size={17} />
              <span>{labels.agent}</span>
            </button>
            <button
              type="button"
              className="studio-solid"
              aria-label={labels.code}
              disabled={!flow}
              onClick={() => setDialog("code")}
            >
              <CodeXml size={17} />
              <span>{labels.code}</span>
            </button>
          </nav>
        </header>
        <section
          className="studio-stage"
          aria-label={labels.preview}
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
                  aria-label={labels.chooseFlow}
                  value={active}
                  onChange={(event) => {
                    if (event.target.value === "new") setDialog("newFlow");
                    else switchDraft(Number(event.target.value));
                  }}
                >
                  {drafts.map((draft, index) => (
                    <option value={index} key={draft.id}>
                      {draft.name}
                    </option>
                  ))}
                  <option value="new">{labels.newOption}</option>
                </select>
              </label>
              {graph && (
                <p>
                  <Orbit size={14} />
                  {graph.nodes.length} {graph.nodes.length === 1 ? labels.step : labels.steps}
                  <i />
                  <GitFork size={14} />
                  {graph.edges.length} {graph.edges.length === 1 ? labels.edge : labels.edges}
                </p>
              )}
            </div>
            {flow && (
              <HelpfulFlow
                key={active}
                {...flow}
                locale={locale}
                nodes={previewNodes ?? []}
                currentId={currentId}
                onSelect={(node) => setSelection(node.id)}
                openOnHover={false}
                hotkey="k"
                trigger={
                  <button type="button" className="studio-preview">
                    <Play size={15} />
                    {labels.openDialog}
                    <kbd>⌘ K</kbd>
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
                locale={locale}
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
                <h2>{labels.invalid}</h2>
                <code>{result.error}</code>
                <button
                  type="button"
                  className="studio-outline"
                  onClick={() => setDialog("editJSON")}
                >
                  {labels.editJSON}
                </button>
              </div>
            )}
          </div>
          <div className="studio-stage-bottom">
            <div className="studio-zoom">
              <button
                type="button"
                aria-label={labels.zoomOut}
                disabled={zoom <= 50}
                onClick={() => setZoom(zoom - 10)}
              >
                <Minus size={16} />
              </button>
              <button
                type="button"
                title={labels.originalSize}
                aria-label={`${zoom}% · ${labels.resetZoom}`}
                onClick={() => setZoom(100)}
              >
                {zoom}%
              </button>
              <button
                type="button"
                aria-label={labels.zoomIn}
                disabled={zoom >= 160}
                onClick={() => setZoom(zoom + 10)}
              >
                <Plus size={16} />
              </button>
              <span className="studio-rule" />
              <button
                type="button"
                aria-label={labels.fit}
                title={labels.fit}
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
                  aria-label={labels.chart}
                  title={labels.chart}
                  aria-pressed={!list}
                  onClick={() => setList(false)}
                >
                  <Workflow size={17} />
                </button>
                <button
                  type="button"
                  aria-label={labels.list}
                  title={labels.list}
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
          <h2 className="helpful-flow-sr">{labels.editor}</h2>
          <nav aria-label={labels.panel}>
            {tabs.map(({ name, Icon }) => (
              <button
                type="button"
                key={name}
                aria-pressed={tab === name}
                onClick={() => setTab(name)}
              >
                <Icon size={16} />
                {labels[name]}
              </button>
            ))}
          </nav>
          {tab === "json" || !flow || !document || !appearance ? (
            editor
          ) : tab === "appearance" ? (
            <AppearanceEditor
              appearance={appearance}
              layout={flow.layout ?? "auto"}
              targetHeight={flow.targetHeight}
              maxHeight={flow.maxHeight}
              onHeight={(field, height) => {
                setFit(false);
                setList(false);
                apply({ ...document, [field]: height }, true);
              }}
              onStyle={(value) => apply(withStyle(document, value), true)}
              onLayout={(layout) => {
                setFit(false);
                setList(false);
                apply({ ...document, layout }, true);
              }}
              onReset={() => {
                const original = parseSource(drafts[active]?.original ?? "", language).flow;
                const defaults = original ? readStyle(original) : {};
                setFit(false);
                setList(false);
                apply(
                  withStyle(
                    {
                      ...document,
                      layout: original?.layout,
                      targetHeight: original?.targetHeight,
                      maxHeight: original?.maxHeight,
                    },
                    defaults,
                  ),
                  true,
                );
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
              onCreate={() => setDialog("newFlow")}
            />
          )}
        </aside>
        {error && (
          <div className="studio-error" role="alert">
            {error}
            <button type="button" aria-label={labels.dismiss} onClick={() => setError("")}>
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
          <StudioDialog title={labels[dialog]} onClose={() => setDialog(null)}>
            {dialog === "newFlow" ? (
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
                  setTab("content");
                  setDialog(null);
                }}
              >
                <label>
                  {labels.nameFlow}
                  <input
                    name="title"
                    required
                    pattern=".*\S.*"
                    maxLength={120}
                    placeholder={labels.flowExample}
                  />
                </label>
                {appearance && (
                  <label className="studio-setting">
                    {labels.inherit}
                    <input type="checkbox" name="inherit" defaultChecked />
                  </label>
                )}
                <button type="submit" className="studio-solid">
                  {labels.createBlank}
                </button>
              </form>
            ) : dialog === "guide" ? (
              <Guide />
            ) : dialog === "agent" ? (
              flow && <AgentGuide flow={flow} />
            ) : dialog === "editJSON" ? (
              editor
            ) : (
              flow && <ExportCode flow={flow} source={source} />
            )}
          </StudioDialog>
        )}
      </main>
    </StudioLanguage.Provider>
  );
}
