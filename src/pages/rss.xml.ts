import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';

const site = new URL(import.meta.env.BASE_URL + '/', import.meta.env.SITE).toString().slice(0, -1);
const escapeXml = (value: string) => value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');

export const GET: APIRoute = async () => {
  const posts = (await getCollection('posts', ({ data }) => data.draft !== true && data.publishedAt <= new Date()))
    .sort((a,b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime()).slice(0,30);
  const items = posts.map(post => `<item><title>${escapeXml(post.data.title)}</title><link>${site}/articles/${encodeURIComponent(post.data.slug)}/</link><guid isPermaLink="true">${site}/articles/${encodeURIComponent(post.data.slug)}/</guid><description>${escapeXml(post.data.description)}</description><pubDate>${post.data.publishedAt.toUTCString()}</pubDate></item>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Kumarism くまりずむ</title><link>${site}/</link><description>For us For Kumamoto — 熊本の観光・グルメ・旅を学生目線で紹介。</description><language>ja</language>${items}</channel></rss>`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
