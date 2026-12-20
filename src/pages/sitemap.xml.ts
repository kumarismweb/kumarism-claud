import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { GENRES, getPostArea, getPostGenres } from '../lib/classification';

// Astro's BASE_URL already ends with "/". Normalize it before joining page paths.
// Sitemap output is rebuilt and deployed immediately on every source update.
const site = new URL(import.meta.env.BASE_URL, import.meta.env.SITE).toString().replace(/\/$/, '');
const xml = (value: string) => value.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');

export const GET: APIRoute = async () => {
  const posts = await getCollection('posts', ({ data }) => data.draft !== true && data.publishedAt <= new Date());
  const categories = [...new Set(posts.map(post => getPostArea(post.data)))];
  const urls = [
    '/', '/articles/', '/categories/', '/genres/', '/about/', '/imadoki/',
    ...GENRES.filter(genre => posts.some(post => getPostGenres({ ...post.data, slug: post.data.slug }).includes(genre))).map(genre => `/genres/${encodeURIComponent(genre)}/`),
    ...posts.map(post => `/articles/${encodeURIComponent(post.data.slug)}/`),
    ...categories.map(category => `/categories/${encodeURIComponent(category)}/`)
  ];
  const body = urls.map(path => `<url><loc>${xml(site + path)}</loc></url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' }
  });
};
