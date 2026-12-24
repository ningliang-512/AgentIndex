// 轻量快照存储：把每日 GitHub 星数写入 TMPDIR，用于计算周涨星差值。
// TMPDIR 非持久（实例重建会清空），因此仅作为近似基线；缺失时回退种子值。

import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs/promises';

const dir = path.join(os.tmpdir(), 'agentindex');
const file = path.join(dir, 'snapshots.json');

function dateKey(offsetDays = 0) {
  return new Date(Date.now() + offsetDays * 86400000).toISOString().slice(0, 10);
}

export async function readSnapshots() {
  try {
    const raw = await fs.readFile(file, 'utf8');
    const data = JSON.parse(raw);
    return data && typeof data === 'object' ? data : {};
  } catch {
    return {};
  }
}

export async function writeSnapshots(data) {
  try {
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(file, JSON.stringify(data), 'utf8');
    return true;
  } catch {
    return false;
  }
}

// 记录今天的快照（按仓库合并）。
export async function recordToday(repoStars) {
  const data = await readSnapshots();
  const today = dateKey(0);
  data[today] = { ...(data[today] || {}), ...repoStars };
  // 仅保留最近 30 天，避免无限增长
  const cutoff = dateKey(-30);
  for (const key of Object.keys(data)) {
    if (key < cutoff) delete data[key];
  }
  return writeSnapshots(data);
}

// 取近 windowDays 天内（不含今天）最早一天、该仓库的星数作为周涨基线。
export async function getWeeklyBaseline(repo, windowDays = 7) {
  const data = await readSnapshots();
  for (let i = windowDays; i >= 1; i -= 1) {
    const day = data[dateKey(-i)];
    if (day && typeof day[repo] === 'number') return day[repo];
  }
  return null;
}

export function snapshotDir() {
  return dir;
}
