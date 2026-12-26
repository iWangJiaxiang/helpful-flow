import {
  BookOpen,
  Bot,
  Boxes,
  Braces,
  Cable,
  CircleHelp,
  CodeXml,
  FileText,
  Globe2,
  History,
  Layers,
  Library,
  Paintbrush,
  Rocket,
  ScrollText,
  Shield,
  Users,
  Workflow,
  Zap,
} from "lucide-react";

export const navigation = [
  {
    title: "开始使用",
    pages: [
      { source: "docs/start.md", path: "", label: "快速开始", icon: Zap },
      { source: "docs/guide.md", path: "guide/", label: "使用说明", icon: BookOpen },
      { source: "docs/AI.md", path: "ai/", label: "AI 接入指南", icon: Bot },
      { source: "docs/quickstart.en.md", path: "en/", label: "English guide", icon: Globe2 },
    ],
  },
  {
    title: "开发指南",
    pages: [
      { source: "docs/integration.md", path: "integration/", label: "宿主集成", icon: Cable },
      { source: "docs/modules.md", path: "modules/", label: "模块复用", icon: Boxes },
      { source: "docs/theming.md", path: "theming/", label: "主题与样式", icon: Paintbrush },
      { source: "docs/DSL.md", path: "dsl/", label: "流程 DSL", icon: Workflow },
      { source: "docs/API.md", path: "api/", label: "API 参考", icon: Braces },
      { source: "docs/storybook.md", path: "storybook/", label: "Storybook", icon: Library },
    ],
  },
  {
    title: "项目",
    pages: [
      { source: "README.zh-CN.md", path: "overview/", label: "项目概览", icon: FileText },
      {
        source: "docs/requirements.md",
        path: "requirements/",
        label: "需求说明",
        icon: CircleHelp,
      },
      { source: "docs/design.md", path: "design/", label: "设计决策", icon: Layers },
      { source: "Agent.md", path: "agent/", label: "Agent 协作", icon: CodeXml },
      { source: "docs/release.md", path: "release/", label: "构建与发布", icon: Rocket },
      { source: "CHANGELOG.md", path: "changelog/", label: "更新记录", icon: History },
      { source: "CONTRIBUTING.md", path: "contributing/", label: "贡献指南", icon: Users },
      { source: "SECURITY.md", path: "security/", label: "安全反馈", icon: Shield },
      { source: "LICENSE", path: "license/", label: "MIT 许可", icon: ScrollText },
    ],
  },
];

export const pages = navigation.flatMap((group) =>
  group.pages.map((page) => ({ ...page, group: group.title })),
);
