import {
  BadgeCheck,
  Building2,
  CalendarCheck,
  ClipboardCheck,
  FileCheck2,
  FilePenLine,
  FilePlus2,
  type LucideIcon,
  PackageCheck,
  Send,
  ShieldCheck,
  ShoppingCart,
  UserPlus,
} from "lucide-react";
import type { FlowEdge, FlowNode } from "../src/index.js";

export type Scenario = "procurement" | "publishing" | "workspace";

interface ExampleStep {
  id: string;
  icon: LucideIcon;
  zh: [string, string];
  en: [string, string];
  keywords?: string[];
  disabled?: boolean;
}

interface Example {
  title: [string, string];
  steps: ExampleStep[];
  edges?: FlowEdge[];
}

const examples: Record<Scenario, Example> = {
  procurement: {
    title: ["采购入库流程", "Purchasing"],
    steps: [
      {
        id: "request",
        icon: FilePlus2,
        zh: ["创建申请", "填好采购清单和预算"],
        en: ["Request", "List items and costs"],
        keywords: ["需求", "预算", "budget"],
      },
      {
        id: "review",
        icon: ClipboardCheck,
        zh: ["采购审批", "核对金额与审批人"],
        en: ["Review", "Check cost and approver"],
        keywords: ["审核", "approval"],
      },
      {
        id: "contract",
        icon: FileCheck2,
        zh: ["合同采购", "先签合同，再下单"],
        en: ["By contract", "Sign before ordering"],
        keywords: ["签约", "contract"],
      },
      {
        id: "direct",
        icon: ShoppingCart,
        zh: ["直接采购", "小额采购直接下单"],
        en: ["Direct order", "For small purchases"],
        keywords: ["小额", "order"],
      },
      {
        id: "receive",
        icon: PackageCheck,
        zh: ["收货入库", "清点到货数量并登记"],
        en: ["Receive goods", "Check and record stock"],
        keywords: ["验收", "库存", "stock"],
      },
    ],
    edges: [
      { source: "request", target: "review" },
      { source: "review", target: "contract" },
      { source: "review", target: "direct" },
      { source: "contract", target: "receive" },
      { source: "direct", target: "receive" },
    ],
  },
  publishing: {
    title: ["内容发布流程", "Editorial workflow"],
    steps: [
      {
        id: "draft",
        icon: FilePenLine,
        zh: ["起草稿件", "编辑正文与配图"],
        en: ["Draft", "Write and add images"],
      },
      {
        id: "verify",
        icon: BadgeCheck,
        zh: ["编辑校对", "核实信息来源"],
        en: ["Proofread", "Check your sources"],
      },
      {
        id: "schedule",
        icon: CalendarCheck,
        zh: ["安排发布", "选择时间与渠道"],
        en: ["Schedule", "Pick a time and channel"],
      },
      {
        id: "publish",
        icon: Send,
        zh: ["发布记录", "查看发布结果"],
        en: ["History", "See where it went live"],
      },
    ],
  },
  workspace: {
    title: ["团队开通流程", "Team setup"],
    steps: [
      {
        id: "team",
        icon: Building2,
        zh: ["团队资料", "设置名称与标识"],
        en: ["Team profile", "Add a name and logo"],
      },
      {
        id: "people",
        icon: UserPlus,
        zh: ["邀请成员", "邀请同事加入团队"],
        en: ["Invite members", "Invite your teammates"],
      },
      {
        id: "roles",
        icon: ShieldCheck,
        zh: ["访问权限", "由管理员设置"],
        en: ["Permissions", "Managed by admins"],
        disabled: true,
      },
      {
        id: "audit",
        icon: BadgeCheck,
        zh: ["安全检查", "核对成员权限"],
        en: ["Security check", "Review permissions"],
      },
    ],
    edges: [
      { source: "team", target: "people" },
      { source: "people", target: "roles" },
      { source: "roles", target: "audit" },
    ],
  },
};

export const scenarios: Scenario[] = ["procurement", "publishing", "workspace"];

export function exampleFlow(scenario: Scenario, english = false) {
  const example = examples[scenario];
  const nodes: FlowNode[] = example.steps.map((step, index) => {
    const [label, description] = english ? step.en : step.zh;
    const Icon = step.icon;
    return {
      id: step.id,
      label,
      description,
      icon: <Icon />,
      href: `#${scenario}/${step.id}`,
      keywords: step.keywords,
      disabled: step.disabled,
      disabledReason: step.disabled ? description : undefined,
      status: index === 0 ? "done" : undefined,
    };
  });
  return { title: example.title[english ? 1 : 0], nodes, edges: example.edges };
}
