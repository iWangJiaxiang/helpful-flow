import { createContext, useContext } from "react";
import { FlowDslError } from "../../src/dsl.js";
import type { Language } from "../language.js";
import en from "./en.json";
import zh from "./zh.json";

export const translations = {
  en: {
    ...en,
    locale: "en",
    connectFrom: (label: string) => `Connect from “${label}”`,
    splitModule: (id: string) =>
      `Module “${id}” is larger than 256 KiB. Split it into smaller modules.`,
    deleteWarning: (label: string) =>
      `Removing “${label}” also removes its links. You can reconnect the remaining steps under Next steps.`,
    conflictHint: (id: string, count: number) =>
      `A module named “${id}” already exists. To keep both, give the ${count} incoming ${count === 1 ? "step" : "steps"} a new module ID. Studio keeps your original draft.`,
  },
  zh: {
    ...zh,
    locale: "zh-CN",
    connectFrom: (label: string) => `从「${label}」连到这一步`,
    splitModule: (id: string) => `模块「${id}」超过了 256 KiB，把它拆成几个小模块再下载。`,
    deleteWarning: (label: string) =>
      `移除「${label}」也会删掉它的连线。要接上前后两步，可以在「下一步」里重新连线。`,
    conflictHint: (id: string, count: number) =>
      `图里已有模块「${id}」。想保留两个模块，就给导入的 ${count} 个步骤换个模块 ID。原图会留在草稿列表里。`,
  },
} satisfies Record<
  Language,
  typeof en & {
    locale: string;
    connectFrom: (label: string) => string;
    splitModule: (id: string) => string;
    deleteWarning: (label: string) => string;
    conflictHint: (id: string, count: number) => string;
  }
>;
export const StudioLanguage = createContext<Language>("en");

export function useStudioLabels() {
  return translations[useContext(StudioLanguage)];
}

export function explainError(reason: unknown, language: string, fallback: string) {
  if (!(reason instanceof Error)) return fallback;
  if (!language.startsWith("zh") || !(reason instanceof FlowDslError)) return reason.message;
  const title = {
    JSON: "JSON 格式有误，检查引号、逗号和括号",
    VERSION: "把 version 设为 1",
    FIELD: "字段或取值无效",
    ID: "检查 ID 的格式，看看有没有重名",
    REFERENCE: "引用的步骤不存在",
    PATH: "检查连线的起点和终点，以及重复连线的设置",
    LINK: "用 /、? 或 # 开头的站内地址",
    LIMIT: "数量或长度超过上限",
    HTTP: "加载失败",
  };
  return `${title[reason.code]} · ${reason.message}`;
}
