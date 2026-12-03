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

const failures = [];
const attrPattern = /\\b(?:href|src|action|poster)=["'](\\/[^"']*)["']/g;
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(attrPattern)) {
    const url = match[1];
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
