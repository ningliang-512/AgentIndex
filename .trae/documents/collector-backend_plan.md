# 接入采集后端实现自动更新 实施计划

## 仓库调研结论

- 当前形态：Vite + React 单页应用，全部数据写死在 [src/data.js](file:///d:/AI网站/src/data.js)，作为 StaticWeb 部署到站点 `37l5bj3m7esw8nujk3t`（`...traesite.cn`）。
- 唯一的"活数据"：[GithubBoard.jsx](file:///d:/AI网站/src/components/GithubBoard.jsx) 从浏览器直连 `api.github.com` 刷总星数（未认证，IP 维度 60 次/小时）；周涨星、新闻、价格、技能热度、中转目录全是静态快照。
- 部署平台能力：支持 FunctionWeb（Node.js 20，单进程，监听 `PORT` 默认 8000，绑定 `0.0.0.0`，仅允许向 `TMPDIR` 写运行时文件）。参考 [function-web-nodejs20.md](file:///c:/Users/NingLiang/.trae-cn/plugins/trae-remote-official/deployment/0.0.43/skills/deployment/references/function-web-nodejs20.md) 与现成的 [static-server.mjs](file:///c:/Users/NingLiang/.trae-cn/plugins/trae-remote-official/deployment/0.0.43/skills/deployment/assets/static-server.mjs) 模式。
- 站点类型切换：现有站点为 StaticWeb，要接入后端必须切到 FunctionWeb（同一 URL，执行路径变化）——已获用户明确同意。
- RSS 可用性预验证：`https://blog.google/rss/` 确认返回合法 RSS 2.0；OpenAI、Anthropic 直链源返回异常页，需在实现时逐项验证并准备备选源（失败则该源回退到人工快照）。
- 用户已确认两项决策：①切换现有站点为 Node 服务（同 URL、前后端同源）；②自动更新范围 = GitHub 总星数 + 周涨星 + 官方新闻；模型价格 / 技能热度 / 中转目录保持人工快照并诚实标注。

## 文件与模块

### 新增（后端 `server/`，零外部运行时依赖，仅用 Node 20 内置模块）
- `server/index.mjs`：Node `http` 服务。静态托管 `dist/`（含 SPA 回退到 `index.html`）；API 路由 `GET /api/data`、`POST /api/refresh`；内存缓存 + 启动采集 + `setInterval` 定时采集；读 `process.env.PORT`，绑定 `0.0.0.0`。
- `server/collect.mjs`：采集编排。GitHub 总星数（`api.github.com/repos/{repo}`，支持 `GITHUB_TOKEN` 提升限额）；周涨星由快照差值计算；新闻来自 RSS 源列表。把采集结果合并到种子数据上返回。
- `server/store.mjs`：快照持久化到 `${TMPDIR:-/tmp}/agentindex/snapshots.json`（按 UTC 日期存各仓库星数），写前 `mkdir recursive`，容忍文件缺失/被清理。
- `server/feed.mjs`：极简 RSS/Atom 解析器（不引第三方包），提取 `item/entry` 的 title、link、pubDate、description，映射为站点新闻结构。
- `server/seed.mjs`：服务器端种子数据（与 `src/data.js` 中相关字段保持一致），采集失败时兜底。
- `deploy/build.sh`、`deploy/run.sh`：POSIX `sh` 适配器脚本（FunctionWeb 契约要求），放在仓库内、部署时复制到临时源根目录。
- `vite.config.js`：新增，仅为本地开发加 `/api` 反向代理到 `http://localhost:8000`；生产构建仍输出 `dist/`。

### 修改（前端）
- 新增 `src/lib/api.js`：`fetchLiveData()` / `triggerRefresh()`，带超时与失败兜底。
- 新增 `src/lib/LiveDataContext.jsx`：上下文提供者，挂载时拉 `/api/data`，把 `projects`、`news`、`updatedAt`、`status` 暴露给组件；初始值用静态种子；客户端每 5 分钟轮询一次。
- `src/App.jsx`：用 `LiveDataProvider` 包裹应用。
- 消费实时数据的组件改为读上下文（保留种子作初始值与失败兜底）：[GithubBoard.jsx](file:///d:/AI网站/src/components/GithubBoard.jsx)、[NewsSection.jsx](file:///d:/AI网站/src/components/NewsSection.jsx)、仪表盘 [ProjectMomentum.jsx](file:///d:/AI网站/src/components/dashboard/ProjectMomentum.jsx)、[NewsPulse.jsx](file:///d:/AI网站/src/components/dashboard/NewsPulse.jsx)、[KpiGrid.jsx](file:///d:/AI网站/src/components/dashboard/KpiGrid.jsx)（KPI 计数派生自实时数据）。
- 顶部/模块加"数据更新于 HH:MM · 自动刷新中"状态徽标；GitHub 手动刷新按钮改为调 `/api/refresh` 后重拉 `/api/data`。
- [src/lib/dashboardMeta.js](file:///d:/AI网站/src/lib/dashboardMeta.js)：更新频率文案对齐真实状态——GitHub / 新闻标注为实时采集；价格 / 技能 / 中转仍标注人工快照。
- `package.json`：可加 `dev:server` 本地脚本；不新增运行时依赖（服务端零依赖以规避锁文件原生模块问题）。

## 实施步骤（按依赖顺序）

1. 写服务端各模块：`seed.mjs` → `feed.mjs`（含一个内嵌样例 RSS 的解析断言）→ `store.mjs` → `collect.mjs` → `index.mjs`（路由 + 定时器 + 静态托管 + SPA 回退）。
2. 本地隔离冒烟：`node -e` 导入 `collect.mjs` 跑一次，断言 GitHub 返回真实星数、至少一个 RSS 源解析出条目、快照读写到 TMPDIR 正常。
3. 写前端 `api.js` + `LiveDataContext`，把上述组件接到上下文（种子兜底），加状态徽标，刷新按钮走后端；更新 `dashboardMeta` 文案。
4. 本地联调：`npm run build` 后 `node server/index.mjs` 起 8000，浏览器开 `http://localhost:8000/`，确认 `/api/data` 返回真实 projects/news、UI 显示更新时间、无控制台错误、无横向溢出、移动端正常；另跑 `npm run dev` 验证代理工作流。
5. 部署准备：建临时源目录，复制 `package.json`、`package-lock.json`、`src/`、`index.html`、`vite.config.js`、`server/`、`deploy/build.sh`、`deploy/run.sh`（排除 `node_modules`/`dist`/`.git`）；写 `execution-config.json`（`nodejs20`，`build.sh`→`npm ci && npm run build` 并把产物+server 拷入 `dist`，`run.sh`→`node server/index.mjs`，`port 8000`）；按契约做部署前校验（端口可证为 8000、绑定 0.0.0.0、无原生依赖、TMPDIR 写带 mkdir）。
6. `sites get` 校验站点、`deployments list` 确认无活动部署，然后 `deployments create --type function-web` 部署到现有站点（类型切换已批准）；`deployments wait` 到成功；`show_deployment_card` 调用一次；清理临时目录。
7. 上线后浏览器打开 `https://37l5bj3m7esw8nujk3t.traesite.cn/#/dashboard`，确认实时徽标时间戳、GitHub 星数为最新、新闻含真实条目、无报错。

## 依赖与注意事项

- 服务端零外部依赖：`build.sh` 只 `npm ci` + `npm run build`，再把 `dist` 静态产物与 `server/*.mjs` 一同拷入输出目录 `dist`；`run.sh` 在 `dist` 内执行 `node server/index.mjs`。服务端静态根用 `new URL('../', import.meta.url)` 定位到 `dist/`。
- 同站部署 → 前端与 `/api/*` 同源，无需 CORS；哈希路由（`#/dashboard`）天然不触发服务端路由，仍加 SPA 回退兜底。
- 周涨星：快照按 UTC 日期存，`weeklyStars = 当前星数 - 近 7 天内最早一天的快照`；无历史时回退种子值并标记"采样中"。TMPDIR 非持久，实例重建后重新积累——可接受，并诚实标注。
- GitHub 限额：无 token 时 60 次/小时/IP；20 分钟采集一次、6 个仓库 ≈ 18 次/小时，安全。可选 `GITHUB_TOKEN` 经环境变量传入（不写入执行配置明文）。
- 新闻源：源列表包含已验证的 Google 博客；实现时验证 OpenAI/Anthropic/Hugging Face 等源，任一失败 → 该源用种子新闻兜底并在 `status` 标注，保证始终有真实条目展示。
- 冷启动：服务 `listen` 后异步触发首次采集；`/api/data` 在缓存未就绪时返回种子 + `pending` 标记，前端显示"采集中"。
- 诚实口径：只有 GitHub 总星/周涨、新闻是真实采集；价格、技能热度、中转目录继续标注为人工快照，不伪造实时。

## 验证

- 解析器：喂样例 RSS 字符串，断言提取出 title/link/pubDate。
- 本地：`npm run build` 通过；`node server/index.mjs` 健康；浏览器 `/api/data` 含真实数据；UI 显示更新时间；无控制台错误；`scrollWidth - clientWidth === 0`；移动端视口正常。
- 部署：远程构建成功、运行时健康（status 9）；线上 `/api/data` 可访问；`show_deployment_card` 恰好调用一次。
- 口径核对：`dashboardMeta` 的来源/频率描述与实际数据来源一致，演示项仍标"样例"。

## 风险与处理

- RSS 源失效：运行时回退到种子并标注该源为快照；实现时验证并加入备选源（Hugging Face 等），确保至少一个真实源可用。
- GitHub 限流（无 token）：缓存最近一次成功结果，失败时返回缓存/种子并提示；必要时后续接入 token。
- 站点类型切换：FunctionWeb 部署失败时，保留上一版成功的 StaticWeb 部署用于回滚，不丢失可用线上版本。
- TMPDIR 非持久导致周涨历史丢失：可接受，标注"采样中"直至重新积累，种子值兜底。
- 构建脚本端口/权限：严格按契约用 POSIX `sh`、`run.sh` 可执行、端口可证为 8000，避免 `Health timeout` / `MODULE_NOT_FOUND`。
