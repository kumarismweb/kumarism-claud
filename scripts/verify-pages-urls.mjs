import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('dist');
const base = '/kumarism/';
const required = [
  'index.html',
  'styles/site.css',
  'favicon.svg',
  'rss.xml',
  'sitemap.xml',
  'editor/index.html',
  'src/main.js',
  'src/style.css'
];

for (const file of required) {
  if (!fs.existsSync(path.join(root, file))) {
    throw new Error(`Missing required Pages file: ${file}`);
  }
}

const htmlFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && entry.name.endsWith('.html')) htmlFiles.push(full);
  }
}
walk(root);

for (const file of ['rss.xml', 'sitemap.xml', 'robots.txt']) {
  const content = fs.readFileSync(path.join(root, file), 'utf8');
  if (content.includes('kumarism.jp')) {
    throw new Error(`Obsolete domain found in ${file}`);
  }
}
const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
if (!robots.includes('https://kumarismweb.github.io/kumarism/sitemap.xml')) {
  throw new Error('robots.txt does not point to the GitHub Pages sitemap');
}
if (fs.existsSync(path.join(root, 'admin'))) {
  throw new Error('Obsolete /admin/ CMS route must not be deployed');
}

const failures = [];
const attrPattern = /(href|src|action|poster)=["']([/][^"']*)["']/g;
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(attrPattern)) {
    const url = match[2];
    if (!url.startsWith('//') && !url.startsWith(base)) {
      failures.push(`${path.relative(root, file)}: ${url}`);
    }
  }
}

if (failures.length) {
  console.error('Invalid root-relative URLs found. All local URLs must include /kumarism/:');
  for (const failure of failures) console.error(' - ' + failure);
  process.exit(1);
}

console.log(`Verified ${htmlFiles.length} HTML files and required assets for ${base}`);
