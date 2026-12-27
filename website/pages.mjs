import {
  BookOpen,
  Bot,
  Boxes,
  Braces,
  Cable,
  CircleHelp,
  CodeXml,
  FileText,
  History,
  Layers,
  Library,
  Map as MapIcon,
  Paintbrush,
  Rocket,
  ScrollText,
  Shield,
  Users,
  Workflow,
  Zap,
} from "lucide-react";

const sections = [
  {
    title: { en: "Get started", zh: "开始使用" },
    pages: [
      {
        path: "",
        icon: Zap,
        en: { label: "Quick start", source: "docs/quickstart.en.md" },
        zh: { label: "快速开始", source: "docs/start.md" },
      },
      {
        path: "guide/",
        icon: BookOpen,
        en: { label: "User guide", source: "docs/en/guide.md" },
        zh: { label: "使用说明", source: "docs/guide.md" },
      },
      {
        path: "ai/",
        icon: Bot,
        en: { label: "Map a task with AI", source: "docs/en/AI.md" },
        zh: { label: "用 AI 画流程图", source: "docs/AI.md" },
      },
      {
        path: "local-agents/",
        icon: MapIcon,
        en: { label: "Local AI navigation", source: "docs/en/local-agents.md" },
        zh: { label: "本地 AI 导航", source: "docs/local-agents.md" },
      },
    ],
  },
  {
    title: { en: "Development", zh: "开发指南" },
    pages: [
      {
        path: "integration/",
        icon: Cable,
        en: { label: "App integration", source: "docs/en/integration.md" },
        zh: { label: "接入现有应用", source: "docs/integration.md" },
      },
      {
        path: "modules/",
        icon: Boxes,
        en: { label: "Reusable modules", source: "docs/en/modules.md" },
        zh: { label: "模块复用", source: "docs/modules.md" },
      },
      {
        path: "theming/",
        icon: Paintbrush,
        en: { label: "Theming", source: "docs/en/theming.md" },
        zh: { label: "主题与样式", source: "docs/theming.md" },
      },
      {
        path: "dsl/",
        icon: Workflow,
        en: { label: "Workflow DSL", source: "docs/en/DSL.md" },
        zh: { label: "流程 DSL", source: "docs/DSL.md" },
      },
      {
        path: "api/",
        icon: Braces,
        en: { label: "API reference", source: "docs/en/API.md" },
        zh: { label: "API 参考", source: "docs/API.md" },
      },
      {
        path: "storybook/",
        icon: Library,
        en: { label: "Storybook", source: "docs/en/storybook.md" },
        zh: { label: "Storybook", source: "docs/storybook.md" },
      },
    ],
  },
  {
    title: { en: "Project", zh: "项目" },
    pages: [
      {
        path: "overview/",
        icon: FileText,
        en: { label: "Overview", source: "README.md" },
        zh: { label: "项目概览", source: "README.zh-CN.md" },
      },
      {
        path: "requirements/",
        icon: CircleHelp,
        en: { label: "Requirements", source: "docs/en/requirements.md" },
        zh: { label: "需求说明", source: "docs/requirements.md" },
      },
      {
        path: "design/",
        icon: Layers,
        en: { label: "Design decisions", source: "docs/en/design.md" },
        zh: { label: "设计决策", source: "docs/design.md" },
      },
      {
        path: "agent/",
        icon: CodeXml,
        en: { label: "Coding agents", source: "docs/en/agent.md" },
        zh: { label: "给编程助手的说明", source: "Agent.md" },
      },
      {
        path: "release/",
        icon: Rocket,
        en: { label: "Build and release", source: "docs/en/release.md" },
        zh: { label: "构建与发布", source: "docs/release.md" },
      },
      {
        path: "changelog/",
        icon: History,
        en: { label: "Changelog", source: "docs/en/changelog.md" },
        zh: { label: "更新记录", source: "CHANGELOG.md" },
      },
      {
        path: "contributing/",
        icon: Users,
        en: { label: "Contributing", source: "docs/en/contributing.md" },
        zh: { label: "贡献指南", source: "CONTRIBUTING.md" },
      },
      {
        path: "security/",
        icon: Shield,
        en: { label: "Security", source: "docs/en/security.md" },
        zh: { label: "安全反馈", source: "SECURITY.md" },
      },
      {
        path: "license/",
        icon: ScrollText,
        en: { label: "MIT license", source: "LICENSE" },
        zh: { label: "MIT 许可", source: "LICENSE" },
      },
    ],
  },
];

export function navigationFor(language) {
  return sections.map((section) => {
    const title = section.title[language] ?? section.title.en;
    return {
      title,
      pages: section.pages.map((page) => ({
        path: page.path,
        icon: page.icon,
        ...(page[language] ?? page.en),
        group: title,
        language,
      })),
    };
  });
}
