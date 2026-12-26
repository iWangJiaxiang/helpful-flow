// Only shipped sample data goes through this dictionary. Never transform uploaded or edited JSON.
const english: Record<string, string> = {
  "AI 内容创作": "AI writing workflow",
  输入主题: "Write a brief",
  填写选题与读者: "Set topic and audience",
  需求: "requirements",
  选题: "topic",
  生成初稿: "Generate draft",
  "AI 起草文章大纲": "Create an outline with AI",
  撰写: "write",
  "AI 润色": "Polish with AI",
  优化语气与表达: "Refine tone and phrasing",
  改写: "rewrite",
  智能: "AI",
  手动编辑: "Edit by hand",
  调整正文与配图: "Edit text and images",
  人工: "manual",
  修改: "revise",
  发布文章: "Publish article",
  选择渠道并发布: "Choose a channel",
  分享: "share",
  渠道: "channel",
  手动: "Manual",
  采购入库流程: "Purchase to receipt",
  创建申请: "Request",
  采购审批: "Review",
  核对预算: "Check the budget",
  直接采购: "Direct order",
  合同采购: "By contract",
  收货入库: "Receive goods",
  验收: "receive",
  小额: "Small",
  大额: "Large",
  内容发布流程: "Editorial workflow",
  起草稿件: "Draft",
  编辑校对: "Proofread",
  发布记录: "History",
  整理素材: "Collect assets",
  搜索归档: "Find in archive",
};

export function sampleText(sample: unknown, language: string) {
  return JSON.stringify(
    sample,
    (_key, value) => {
      if (language === "en" && typeof value === "string" && Object.hasOwn(english, value))
        return english[value];
      return value;
    },
    2,
  );
}
