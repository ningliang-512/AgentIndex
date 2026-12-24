// 极简 RSS / Atom 解析器（零外部依赖），仅提取本站新闻所需字段。
// 对受信任的官方博客源足够；不处理命名空间嵌套等复杂情况。

function stripCdata(text) {
  if (text == null) return '';
  return String(text)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();
}

function decodeEntities(text) {
  return String(text)
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// 取第一个 <tag>...</tag> 的文本内容（含 CDATA），不区分大小写。
function inner(block, tag) {
  const re = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'i');
  const m = block.match(re);
  return m ? stripCdata(m[1]) : '';
}

function attr(block, tag, name) {
  const re = new RegExp(`<${tag}\\b[^>]*\\b${name}\\s*=\\s*["']([^"']*)["']`, 'i');
  const m = block.match(re);
  return m ? m[1].trim() : '';
}

function toDate(text) {
  if (!text) return null;
  const d = new Date(text);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

function toDateStr(d) {
  return d.toISOString().slice(0, 10);
}

function plainSummary(html, max = 140) {
  const text = decodeEntities(stripCdata(html)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length > max ? `${text.slice(0, max).trim()}…` : text;
}

export function parseFeed(xml, { source = '官方博客', category = '行业动态' } = {}) {
  if (!xml || typeof xml !== 'string') return [];
  const isAtom = /<feed\b/i.test(xml) && /<entry\b/i.test(xml);
  const itemRe = isAtom ? /<entry\b[\s\S]*?<\/entry>/gi : /<item\b[\s\S]*?<\/item>/gi;
  const blocks = xml.match(itemRe) || [];
  const items = [];
  for (const block of blocks) {
    const title = decodeEntities(inner(block, 'title'));
    if (!title) continue;
    let url = '';
    if (isAtom) {
      // Atom: <link href="..."/> 优先 rel="alternate"
      const links = block.match(/<link\b[^>]*>/gi) || [];
      for (const l of links) {
        const href = attr(l, 'link', 'href');
        if (href) {
          if (/rel\s*=\s*["']alternate["']/i.test(l) || !url) url = href;
        }
      }
    } else {
      url = inner(block, 'link');
      if (!url) {
        const g = attr(block, 'guid', 'isPermaLink');
        if (!g) url = inner(block, 'guid');
      }
    }
    const dateRaw = inner(block, 'pubDate') || inner(block, 'dc:date') || inner(block, 'published') || inner(block, 'updated');
    const d = toDate(dateRaw);
    const summary = plainSummary(inner(block, 'description') || inner(block, 'content') || inner(block, 'summary'));
    items.push({
      source,
      category,
      title,
      url: decodeEntities(url),
      date: d ? toDateStr(d) : '',
      summary,
      live: true,
    });
  }
  return items;
}

// rss2json 代理返回的 JSON（官方 feed 直连超时时的备源，如 Hugging Face）。
export function parseRss2Json(text, { source = '官方博客', category = '行业动态' } = {}) {
  let data;
  try { data = JSON.parse(text); } catch { return []; }
  if (!Array.isArray(data?.items)) return [];
  return data.items
    .filter((item) => item?.title)
    .map((item) => {
      const d = toDate(item.pubDate);
      return {
        source,
        category,
        title: decodeEntities(item.title),
        url: decodeEntities(item.link || item.guid || ''),
        date: d ? toDateStr(d) : '',
        summary: plainSummary(item.description || item.content || ''),
        live: true,
      };
    });
}

// 自测：内嵌样例 RSS
export function selfTest() {
  const sample = `<?xml version="1.0"?>
<rss version="2.0"><channel>
<item><title>Hello &amp; World</title><link>https://example.com/a</link><pubDate>Mon, 16 Nov 2026 08:00:00 +0000</pubDate><description><![CDATA[<p>Summary text</p>]]></description></item>
<item><title>Second</title><link>https://example.com/b</link><pubDate>bad-date</pubDate><description>plain</description></item>
</channel></rss>`;
  const out = parseFeed(sample, { source: 'Test' });
  if (out.length !== 2) throw new Error(`expected 2 items, got ${out.length}`);
  if (out[0].title !== 'Hello & World') throw new Error('title decode failed');
  if (out[0].url !== 'https://example.com/a') throw new Error('link failed');
  if (out[0].date !== '2026-11-16') throw new Error('date failed');
  if (out[0].summary !== 'Summary text') throw new Error('summary failed');
  if (out[1].date !== '') throw new Error('bad date should be empty');
  return true;
}
