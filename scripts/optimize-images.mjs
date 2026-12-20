import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(process.argv[2] || 'dist');
const extensions = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const minBytes = 120 * 1024;
const files = [];

async function walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.isFile() && extensions.has(path.extname(entry.name).toLowerCase())) files.push(full);
  }
}

await walk(root);
let optimized = 0;
let saved = 0;
let skipped = 0;

for (let i = 0; i < files.length; i += 3) {
  await Promise.all(files.slice(i, i + 3).map(async (file) => {
    const before = (await fs.stat(file)).size;
    if (before < minBytes) { skipped++; return; }
    const ext = path.extname(file).toLowerCase();
    const temp = file + '.optimized';
    try {
      let pipeline = sharp(file, { failOn: 'none' }).rotate().resize({
        width: 2000,
        height: 2000,
        fit: 'inside',
        withoutEnlargement: true
      });
      if (ext === '.jpg' || ext === '.jpeg') pipeline = pipeline.jpeg({ quality: 82, mozjpeg: true });
      else if (ext === '.png') pipeline = pipeline.png({ compressionLevel: 9, adaptiveFiltering: true });
      else pipeline = pipeline.webp({ quality: 80 });
      await pipeline.toFile(temp);
      const after = (await fs.stat(temp)).size;
      if (after < before) {
        await fs.rename(temp, file);
        optimized++;
        saved += before - after;
      } else {
        await fs.unlink(temp);
        skipped++;
      }
    } catch (error) {
      await fs.rm(temp, { force: true });
      console.warn('Image optimization skipped:', path.relative(root, file), error.message);
      skipped++;
    }
  }));
}
console.log(`Image optimization: ${optimized} files reduced, ${(saved / 1024 / 1024).toFixed(2)} MiB saved, ${skipped} skipped.`);
