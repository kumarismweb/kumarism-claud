import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(process.argv[2] || 'dist');
const preferred = path.join(root, 'images/uploads/IMG_0085-1.jpeg');
const fallback = path.join(root, 'images/first-post.webp');
const source = await fs.stat(preferred).then(() => preferred).catch(() => fallback);
const output = path.join(root, 'images/og-kumarism.jpg');
const overlay = Buffer.from(`<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#123b56" stop-opacity=".82"/><stop offset=".62" stop-color="#123b56" stop-opacity=".38"/><stop offset="1" stop-color="#123b56" stop-opacity=".05"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#shade)"/>
<text x="82" y="260" fill="#ffffff" font-family="Georgia,serif" font-size="86" font-weight="bold" letter-spacing="-2">Kumarism</text>
<text x="88" y="330" fill="#ffffff" font-family="Arial,sans-serif" font-size="28" letter-spacing="5">FOR US, FOR KUMAMOTO.</text>
<rect x="88" y="374" width="96" height="6" rx="3" fill="#f2b24b"/>
<text x="88" y="438" fill="#ffffff" font-family="sans-serif" font-size="32">熊本の魅力を、メンバーの目線で。</text>
</svg>`);
await sharp(source).rotate().resize(1200, 630, { fit: 'cover', position: 'centre' })
  .composite([{ input: overlay }]).jpeg({ quality: 86, mozjpeg: true }).toFile(output);
const stat = await fs.stat(output);
console.log(`Generated 1200x630 social preview: ${path.relative(root, output)} (${Math.round(stat.size / 1024)} KiB)`);
