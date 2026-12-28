// Only shipped sample data goes through this dictionary. Never transform uploaded or edited JSON.
const english: Record<string, string> = {
  "AI 内容创作": "AI writing workflow",
  输入主题: "Write a brief",
  "写给谁，讲什么": "Pick a topic and audience",
  需求: "requirements",
  选题: "topic",
  生成初稿: "Generate draft",
  根据主题写出第一版: "Turn the brief into a draft",
  撰写: "write",
  "AI 润色": "Polish with AI",
  让句子读起来更顺: "Smooth out the wording",
  改写: "rewrite",
  智能: "AI",
  手动编辑: "Edit by hand",
  修改正文和配图: "Edit text and images",
  人工: "manual",
  修改: "revise",
  发布文章: "Publish article",
  选好平台再发布: "Choose where to publish",
  分享: "share",
  渠道: "channel",
  自己改: "By hand",
  "交给 AI": "With AI",
  采购入库流程: "Purchasing",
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
  搜索归档: "Search the archive",
  请求重试: "Retry a request",
  发送请求: "Send request",
  查看回执: "View receipt",
  结果不确定时重试原请求: "Retry the original request if the outcome is unclear",
  收到确认: "Confirmed",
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
