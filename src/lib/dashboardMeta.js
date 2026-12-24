// 仪表盘各模块的数据来源与更新频率口径，与首页“数据口径”弹层保持一致。
// 后端已接入：GitHub 总星数与官方新闻为自动采集；其余为人工快照或演示指标。
export const moduleMeta = {
  '01': {
    source: '模型官方定价页 · GitHub REST API · 官方博客 RSS · 站点公开资料',
    frequency: 'GitHub 与新闻自动采集（每 20 分钟）；价格为人工快照',
  },
  '02': {
    source: '模型与 Agent 产品官方定价页',
    frequency: '人工维护快照，定价页改版后复核更新',
  },
  '03': {
    source: '价格、开源、新闻等模块汇总计算',
    frequency: '随各上游数据源更新；派生值实时重算',
  },
  '04': {
    source: 'GitHub REST API；周增量由每日 Star 快照差值计算',
    frequency: '总星数自动采集；周涨星每日 00:00 UTC 差值（采样期间为种子值）',
  },
  '05': {
    source: 'MCP / Agent 官方仓库与技能市场',
    frequency: '目录人工整理；使用热度为演示指标',
  },
  '06': {
    source: 'OpenAI、Anthropic、Google、Hugging Face 等官方博客 RSS',
    frequency: '每 20 分钟自动采集，失败源回退人工快照',
  },
  '07': {
    source: '站点公开资料、官方文档与人工提交',
    frequency: '人工巡检，提交后审核',
  },
};
