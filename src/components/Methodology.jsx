export default function Methodology() {
  return (
    <div className="methodology-content">
      <div className="method-intro"><span className="lime-tag">透明优先</span><p>当前网站为可交互产品版本：模型价格、订阅价与新闻使用<strong>公开来源快照</strong>；GitHub 总星数支持在线刷新；周涨星与 Skills 热度为<strong>明确标注的演示指标</strong>，不代表实时统计。</p></div>
      <div className="method-table-wrap"><table className="method-table"><thead><tr><th>模块</th><th>数据来源</th><th>生产更新频率</th><th>排序规则</th></tr></thead><tbody>
        <tr><td>价格监控</td><td>模型与产品官方定价页；中转站官方价格说明</td><td>每日 08:00 CST，支持人工复核</td><td>模型默认输入价升序；订阅默认月价升序；可切换</td></tr>
        <tr><td>GitHub 榜单</td><td>GitHub REST API；每日 Star 历史快照</td><td>总星数按次刷新；周增量每日 00:00 UTC</td><td>周增速、周增量、总星数分别降序</td></tr>
        <tr><td>Skills</td><td>MCP / Agent 官方仓库与技能市场</td><td>每日 02:00 UTC，编辑复核</td><td>目标口径：下载 40% + 调用 30% + 增长 20% + 社区 10%</td></tr>
        <tr><td>新闻热点</td><td>OpenAI、Anthropic、Google 等官方博客</td><td>每 30 分钟采集，人工去重</td><td>发布时间倒序，重大官方发布编辑置顶</td></tr>
        <tr><td>中转站目录</td><td>站点公开资料、官方文档与人工提交</td><td>每日巡检，提交后人工审核</td><td>公开资料优先，其余按名称；不以价格单独推荐</td></tr>
      </tbody></table></div>
      <div className="method-grid">
        <div><span>01 / PRICE</span><h3>统一计价单位</h3><p>模型统一为每 100 万 tokens 的输入与输出美元刊例价。人民币按 1 USD = 7.2 CNY 展示，仅用于横向比较，不作为结算汇率。</p></div>
        <div><span>02 / WEEKLY</span><h3>周涨星如何计算</h3><p>周增量 = 当日星数 − 7 天前星数；周增速 = 周增量 ÷ 7 天前星数。GitHub 不直接提供该指标，必须依赖连续历史快照。</p></div>
        <div><span>03 / DESIGN</span><h3>信息表达原则</h3><p>单页锚点导航、表格优先、等宽数字、来源可点击。暖纸白与荧光绿建立识别，兼顾键盘焦点、移动布局与减少动态效果偏好。</p></div>
      </div>
      <p className="method-footnote">生产频率为目标架构说明；当前静态部署不会自动运行采集任务。任何无法核验的数据都应标记“待复核”，而不是估算填充。</p>
    </div>
  );
}
