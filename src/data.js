export const models = [
  { id: 'gpt-6-3-astra', provider: 'OpenAI', name: 'GPT-6.3 Astra', input: 8, output: 40, context: '1M', note: '旗舰推理 · 短上下文价', url: 'https://platform.openai.com/docs/pricing', updated: '2026-12-24' },
  { id: 'claude-opus-5-6', provider: 'Anthropic', name: 'Claude Opus 5.6', input: 4, output: 20, context: '1M', note: '复杂任务', url: 'https://docs.anthropic.com/en/docs/about-claude/pricing', updated: '2026-12-24' },
  { id: 'gemini-4-carbon', provider: 'Google', name: 'Gemini 4 Carbon', input: 4, output: 20, context: '1M', note: '多模态推理', url: 'https://ai.google.dev/gemini-api/docs/pricing', updated: '2026-12-24' },
  { id: 'gemini-3-8-flash', provider: 'Google', name: 'Gemini 3.8 Flash', input: 0.75, output: 3.75, context: '1M', note: '高吞吐 · 促销价至 12-31', url: 'https://ai.google.dev/gemini-api/docs/pricing', updated: '2026-12-24' },
  { id: 'deepseek-v4-pro', provider: 'DeepSeek', name: 'DeepSeek V4 Pro', input: 1.32, output: 3.96, context: '1M', note: '高峰价 · 低谷半价', url: 'https://api-docs.deepseek.com/quick_start/pricing', updated: '2026-12-24' },
];

export const agentPlans = [
  { id: 'chatgpt-go', provider: 'OpenAI', name: 'ChatGPT Go', price: 8, cycle: '月', level: '轻量入门', capability: '通用对话与日常任务 · 可能含广告', url: 'https://chatgpt.com/pricing' },
  { id: 'chatgpt-plus', provider: 'OpenAI', name: 'ChatGPT Plus', price: 20, cycle: '月', level: '个人进阶', capability: 'GPT-6 全系与 Codex', url: 'https://chatgpt.com/pricing' },
  { id: 'chatgpt-pro-100', provider: 'OpenAI', name: 'ChatGPT Pro 100', price: 100, cycle: '月', level: '专业高强度', capability: '更高周额度 · 含 $100 API 额度', url: 'https://chatgpt.com/pricing' },
  { id: 'chatgpt-pro-200', provider: 'OpenAI', name: 'ChatGPT Pro 200', price: 200, cycle: '月', level: '专业高强度', capability: '最高周额度 · 含 $200 API 额度', url: 'https://chatgpt.com/pricing' },
  { id: 'claude-pro', provider: 'Anthropic', name: 'Claude Pro', price: 20, cycle: '月', level: '个人进阶', capability: '更多用量与 Claude Code · 年付 $17/月', url: 'https://claude.com/pricing' },
  { id: 'claude-max', provider: 'Anthropic', name: 'Claude Max', price: 100, cycle: '月', level: '高用量', capability: '5 倍 Pro 用量 · 含 $100 API 额度', url: 'https://claude.com/pricing' },
  { id: 'claude-ultra', provider: 'Anthropic', name: 'Claude Ultra', price: 200, cycle: '月', level: '最高用量', capability: '10 倍周用量 · 含 $200 API 额度', url: 'https://claude.com/pricing' },
  { id: 'grok-build-premium', provider: 'Grok Build', name: 'Grok Build Premium', price: 30, cycle: '月', level: '开发者', capability: '原 Cursor · 云端 Agent 与第三方模型', url: 'https://grok.com/pricing' },
  { id: 'grok-build-super', provider: 'Grok Build', name: 'Grok Build Super', price: 100, cycle: '月', level: '专业开发者', capability: '原 Cursor · 15 倍 Plus 用量', url: 'https://grok.com/pricing' },
  { id: 'grok-build-ultra', provider: 'Grok Build', name: 'Grok Build Ultra', price: 200, cycle: '月', level: '最高用量', capability: '原 Cursor · 50 倍 Plus 用量', url: 'https://grok.com/pricing' },
];

export const relayPrices = [
  { id: 'openrouter-price', provider: 'OpenRouter', name: 'Standard', price: '模型原价', fee: '充值费 5.5%', protocol: 'OpenAI 兼容', settlement: '按量 / 美元', url: 'https://openrouter.ai/pricing', verified: true },
  { id: 'catalog-price', provider: '目录服务', name: '其他中转站', price: '待站点复核', fee: '不展示估值', protocol: '见下方目录', settlement: '以站点为准', url: '#gateways', verified: false },
];

export const projects = [
  { repo: 'langchain-ai/langchain', name: 'LangChain', owner: 'langchain-ai', description: '大模型应用与 Agent 编排框架', language: 'Python', stars: 149862, weeklyStars: 2380, weeklyGrowth: 4.8, category: 'Agent 框架' },
  { repo: 'browser-use/browser-use', name: 'browser-use', owner: 'browser-use', description: '让 AI Agent 自主操作浏览器', language: 'Python', stars: 121272, weeklyStars: 4120, weeklyGrowth: 8.6, category: '浏览器 Agent' },
  { repo: 'OpenHands/OpenHands', name: 'OpenHands', owner: 'OpenHands', description: '开源 AI 软件开发智能体', language: 'Python', stars: 69204, weeklyStars: 1860, weeklyGrowth: 5.9, category: '编程 Agent' },
  { repo: 'microsoft/autogen', name: 'AutoGen', owner: 'microsoft', description: '多智能体应用开发框架', language: 'Python', stars: 61928, weeklyStars: 720, weeklyGrowth: 2.4, category: '多智能体' },
  { repo: 'crewAIInc/crewAI', name: 'CrewAI', owner: 'crewAIInc', description: '角色协作式智能体工作流', language: 'Python', stars: 61054, weeklyStars: 1310, weeklyGrowth: 6.2, category: '多智能体' },
  { repo: 'openai/openai-agents-python', name: 'Agents SDK', owner: 'openai', description: 'OpenAI 轻量级 Agent 开发套件', language: 'Python', stars: 30699, weeklyStars: 1540, weeklyGrowth: 10.7, category: 'Agent 框架' },
];

export const skills = [
  { rank: 1, name: 'Web Search', author: 'AgentIndex 精选', category: '信息检索', uses: 98200, growth: 18.2, description: '搜索网页并汇总带来源的结果', icon: 'search', url: 'https://github.com/modelcontextprotocol/servers' },
  { rank: 2, name: 'Browser Use', author: 'browser-use', category: '浏览器', uses: 86400, growth: 15.7, description: '页面浏览、点击、表单与任务自动化', icon: 'browser', url: 'https://github.com/browser-use/browser-use' },
  { rank: 3, name: 'GitHub', author: 'GitHub', category: '开发协作', uses: 74100, growth: 11.3, description: '仓库、Issue、PR 与代码审查操作', icon: 'github', url: 'https://github.com/github/github-mcp-server' },
  { rank: 4, name: 'Filesystem', author: 'MCP Servers', category: '文件处理', uses: 63800, growth: 8.4, description: '安全读取、写入与整理本地文件', icon: 'file', url: 'https://github.com/modelcontextprotocol/servers' },
  { rank: 5, name: 'Postgres', author: 'MCP Servers', category: '数据库', uses: 49200, growth: 6.8, description: '数据库结构检查与 SQL 查询', icon: 'database', url: 'https://github.com/modelcontextprotocol/servers' },
  { rank: 6, name: 'Playwright', author: 'Microsoft', category: '浏览器', uses: 43700, growth: 12.1, description: '端到端浏览器测试与页面验证', icon: 'play', url: 'https://github.com/microsoft/playwright-mcp' },
  { rank: 7, name: 'Slack', author: 'MCP Servers', category: '团队协作', uses: 32800, growth: 4.9, description: '频道消息检索与团队通知', icon: 'message', url: 'https://github.com/modelcontextprotocol/servers' },
  { rank: 8, name: 'SQLite', author: 'MCP Servers', category: '数据库', uses: 27600, growth: 3.7, description: '轻量数据查询与业务分析', icon: 'database', url: 'https://github.com/modelcontextprotocol/servers' },
];

export const news = [
  { id: 1, date: '2026-11-20', source: 'OpenAI', category: '产品发布', title: 'OpenAI DevDay 2026：面向 Agent 开发的新工具与平台能力', summary: '从模型到开发工具，官方汇总本年度面向智能体构建者的关键更新。', url: 'https://openai.com/zh-Hans-CN/index/devday-2026-recap/', featured: true },
  { id: 2, date: '2026-11-18', source: 'OpenAI', category: '模型动态', title: 'GPT-6 Astra 发布，旗舰模型能力继续向复杂推理推进', summary: '官方模型介绍与能力边界说明，价格信息已同步至模型价格监控。', url: 'https://openai.com/index/gpt-6-astra/' },
  { id: 3, date: '2026-11-17', source: 'Anthropic', category: 'Agent 生态', title: 'Claude Managed Agents 开启自托管私测', summary: '让团队在自己的基础设施中运行托管智能体，兼顾部署控制与运维效率。', url: 'https://claude.com/resources/articles/self-hosted-claude-managed-agents' },
  { id: 4, date: '2026-11-15', source: 'Anthropic', category: 'Agent 生态', title: 'Claude Marketplace 新增 25+ 智能体与产品', summary: '第三方 Agent 生态继续扩展，覆盖研究、编程与企业工作流程。', url: 'https://claude.com/resources/articles/new-agents-and-products-claude-marketplace' },
  { id: 5, date: '2026-11-13', source: 'Google', category: '模型动态', title: 'Gemini 3.5 模型家族更新', summary: 'Google 公布新一代 Gemini 模型能力及开发者使用方式。', url: 'https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-5/' },
  { id: 6, date: '2026-11-11', source: 'Google DeepMind', category: '研究进展', title: 'Gemini Robotics ER2：让智能体理解并操作物理世界', summary: '机器人基础模型研究更新，连接视觉、语言与真实环境行动。', url: 'https://blog.google/innovation-and-ai/models-and-research/google-deepmind/gemini-robotics-er-2/' },
];

export const gateways = [
  { name: 'OpenRouter', url: 'https://openrouter.ai', type: '国际聚合', protocol: 'OpenAI 兼容', billing: '按量', models: '700+ 模型', status: '官方资料', region: '海外', description: '统一 API、模型路由与用量统计', verified: true },
  { name: 'SiliconFlow', url: 'https://siliconflow.cn', type: '模型平台', protocol: 'OpenAI 兼容', billing: '按量', models: '开源模型为主', status: '目录整理', region: '国内', description: '模型推理服务与开发者 API 平台', verified: false },
  { name: 'AiHubMix', url: 'https://aihubmix.com', type: '国内聚合', protocol: 'OpenAI 兼容', billing: '按量', models: '多模型', status: '目录整理', region: '国内', description: '多模型 API 聚合与统一调用入口', verified: false },
  { name: 'DMXAPI', url: 'https://www.dmxapi.cn', type: '国内聚合', protocol: 'OpenAI 兼容', billing: '按量', models: '多模型', status: '目录整理', region: '国内', description: '企业级大模型 API 聚合服务', verified: false },
  { name: 'API2D', url: 'https://api2d.com', type: '国内聚合', protocol: 'OpenAI 兼容', billing: '按量', models: '多模型', status: '目录整理', region: '国内', description: '面向开发者的 API 转发与计费服务', verified: false },
  { name: 'One API', url: 'https://github.com/songquanpeng/one-api', type: '自托管', protocol: 'OpenAI 兼容', billing: '自建', models: '取决于渠道', status: '开源项目', region: '自托管', description: '开源多渠道大模型 API 管理网关', verified: true },
];

export const signals = [
  { value: '700+', label: 'OpenRouter 可路由模型', source: '官方公开资料', tone: 'dark' },
  { value: '↓ 90%', label: 'DeepSeek 输出价较 GPT-6.3 Astra', source: '按本页美元刊例价计算', tone: 'green' },
  { value: '6', label: '个 Agent 开源项目纳入观察', source: 'GitHub REST API', tone: 'plain' },
  { value: '3', label: '类技能需求持续升温', source: '检索 / 浏览器 / 开发协作', tone: 'plain' },
];

export const searchEntries = [
  ...models.map((item) => ({ title: item.name, meta: `模型价格 · ${item.provider}`, href: '#pricing', keywords: `${item.name} ${item.provider} 模型 价格` })),
  ...agentPlans.map((item) => ({ title: item.name, meta: `Agent 产品 · $${item.price}/月`, href: '#pricing', keywords: `${item.name} ${item.provider} 订阅 价格` })),
  ...projects.map((item) => ({ title: item.name, meta: `开源项目 · ${item.category}`, href: '#github', keywords: `${item.name} ${item.repo} ${item.category} GitHub` })),
  ...skills.map((item) => ({ title: item.name, meta: `Skills · ${item.category}`, href: '#skills', keywords: `${item.name} ${item.category} 技能 工具` })),
  ...news.map((item) => ({ title: item.title, meta: `新闻 · ${item.source}`, href: '#news', keywords: `${item.title} ${item.source} ${item.category}` })),
  ...gateways.map((item) => ({ title: item.name, meta: `中转站 · ${item.type}`, href: '#gateways', keywords: `${item.name} ${item.type} ${item.protocol} 中转 API` })),
];

// 价格历史（周巡检追加；output = USD/1M）
export const priceHistory = [
  { date: '2026-12-24', prices: { 'GPT-6.3 Astra': 40, 'Claude Opus 5.6': 20, 'Gemini 4 Carbon': 20, 'Gemini 3.8 Flash': 3.75, 'DeepSeek V4 Pro': 3.96 } },
  { date: '2026-12-28', prices: { 'GPT-6.3 Astra': 40, 'Claude Opus 5.6': 20, 'Gemini 4 Carbon': 20, 'Gemini 3.8 Flash': 3.75, 'DeepSeek V4 Pro': 3.96 } },
];
