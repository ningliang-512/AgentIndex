import { runCollect } from './_lib.mjs';

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export default async () => {
  try {
    const data = await runCollect(false);
    const items = (data.news || []).map((n) => `    <item>
      <title>${esc(n.titleZh || n.title)}</title>
      <link>${esc(n.url)}</link>
      <guid isPermaLink="false">${esc(n.url || n.title)}</guid>
      <pubDate>${new Date(n.date || Date.now()).toUTCString()}</pubDate>
      <description>${esc(n.summaryZh || n.summary || '')}</description>
      <category>${esc(n.source || '')}</category>
    </item>`).join('\n');
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>AgentIndex · 智能体观测站</title>
  <link>https://agentindex-ning.netlify.app/</link>
  <description>AI 行业新闻聚合（OpenAI / Anthropic / Google / Hugging Face）</description>
  <language>zh-CN</language>
  <lastBuildDate>${new Date(data.meta?.updatedAt || Date.now()).toUTCString()}</lastBuildDate>
${items}
</channel></rss>`;
    return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=1800' } });
  } catch (error) {
    return new Response('collect failed', { status: 500 });
  }
};
