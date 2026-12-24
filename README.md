# AgentIndex · 智能体观测站

追踪模型价格、开源项目、技能工具与行业信号的观测站。线上部署：https://37l5bj3m7esw8nujk3t.traesite.cn/（TRAE 托管，匿名访问需登录 TRAE）

## 结构

- `src/` — Vite + React 前端（首页 + 仪表盘，哈希路由）
- `server/` — Node 采集后端（`/api/data`、`/api/refresh`），前端拿不到数据时回退到 `src/data.js` 种子数据
- `deploy/` — 构建与运行脚本
- `design/` — 设计稿
- `.trae/documents/` — 采集后端方案文档

## 本地运行

```bash
npm install
npm run dev          # 前端开发
npm run dev:server   # 采集后端
npm run build        # 构建到 dist/
npm start            # 运行后端
```

## 注意

- 当前数据为 2026-11-22 快照，部分指标为演示/种子数据，价格与榜单需复核后再引用。
- 线上 traesite 部署为静态快照，采集后端未确认在该部署上运行。
