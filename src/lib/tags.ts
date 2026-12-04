import { gunzipSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import archive from '../data/wordpress-tags.json.gz.b64?raw';

const tagsBySlug = JSON.parse(
  gunzipSync(Buffer.from(archive.trim(), 'base64')).toString('utf8')
) as Record<string, string[]>;

/**
 * WordPress tags are retained for their search value, but near-duplicates,
 * broad place names and internal labels are normalized before publication.
 */
const tagAliases: Record<string, string> = {
  'グルメ': '食べる',
  '旅館、宿、ホテル': '宿泊',
  'ランチコース': 'ランチ',
  '家族': '家族旅行',
  '自然を満喫': '自然',
  'エール飯': 'テイクアウト',
  '熊本エール飯': 'テイクアウト',
  'アクティビティ': '体験',
  'くま川鉄道': '鉄道・列車',
  '中華': '中華料理'
};

// These are better represented by the article's area/category or are internal labels.
const hiddenTags = new Set(['JR', 'kumamoto', 'Kumarism', '熊本', '人吉', '美里']);

export function getPostTags(slug: string): string[] {
  const normalized = (tagsBySlug[slug] ?? [])
    .filter((tag) => !hiddenTags.has(tag))
    .map((tag) => tagAliases[tag] ?? tag);
  return [...new Set(normalized)];
}
