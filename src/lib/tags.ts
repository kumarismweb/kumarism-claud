import { gunzipSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import archive from '../data/wordpress-tags.json.gz.b64?raw';
const tagsBySlug = JSON.parse(gunzipSync(Buffer.from(archive.trim(), 'base64')).toString('utf8')) as Record<string, string[]>;
export function getPostTags(slug: string): string[] { return tagsBySlug[slug] ?? []; }
