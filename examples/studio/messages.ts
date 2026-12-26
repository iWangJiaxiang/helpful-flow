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
    splitModule: (id: string) => `Split the module ${id} into files under 256 KiB.`,
    deleteWarning: (label: string) =>
      `Removing “${label}” deletes its links. The adjacent steps will stay separate.`,
    conflictHint: (id: string, count: number) =>
      `“${id}” is already in use. Choose a new ID for ${count} imported ${count === 1 ? "step" : "steps"}. Your original draft will be kept.`,
  },
  zh: {
    ...zh,
    locale: "zh-CN",
    connectFrom: (label: string) => `从「${label}」连入`,
    splitModule: (id: string) => `模块 ${id} 超过 256 KiB，请先拆分内容。`,
    deleteWarning: (label: string) => `将同时移除「${label}」的所有连线，前后步骤不会自动连接。`,
    conflictHint: (id: string, count: number) =>
      `当前流程已有「${id}」。可以为导入的 ${count} 个步骤使用新模块 ID。原流程会保留在草稿列表里。`,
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
    JSON: "JSON 格式有误，请检查引号、逗号和括号",
    VERSION: "只支持版本 1",
    FIELD: "字段或取值无效",
    ID: "请检查 ID 格式和重复项",
    REFERENCE: "引用的步骤不存在",
    PATH: "请检查连线方向、重复声明及端点",
    LINK: "只允许站内路径、查询或锚点",
    LIMIT: "已超过允许的数量或长度",
    HTTP: "加载失败",
  };
  return `${title[reason.code]} · ${reason.message}`;
}
