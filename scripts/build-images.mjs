import { readdir, mkdir } from 'node:fs/promises';
import { basename, extname, join, resolve } from 'node:path';
import sharp from 'sharp';

const sourceDirectory = resolve('assets/images');
const outputDirectory = resolve('apps/web/public/images');
const supportedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const targetWidths = [480, 960, 1440];

await mkdir(outputDirectory, { recursive: true });
const entries = await readdir(sourceDirectory, { withFileTypes: true });
const sources = entries.filter(
  (entry) => entry.isFile() && supportedExtensions.has(extname(entry.name).toLowerCase()),
);

for (const entry of sources) {
  const inputPath = join(sourceDirectory, entry.name);
  const metadata = await sharp(inputPath, { failOn: 'error' }).metadata();
  if (!metadata.width || metadata.width < 1) {
    throw new Error(`Image has no valid width: ${entry.name}`);
  }

  const stem = basename(entry.name, extname(entry.name)).replace(/[^a-zA-Z0-9_-]+/g, '-');
  const widths = [...new Set(targetWidths.map((width) => Math.min(width, metadata.width)))];
  for (const width of widths) {
    const image = sharp(inputPath, { failOn: 'error' })
      .rotate()
      .resize({ width, withoutEnlargement: true });
    await Promise.all([
      image
        .clone()
        .avif({ quality: 55, effort: 5 })
        .toFile(join(outputDirectory, `${stem}-${width}.avif`)),
      image
        .clone()
        .webp({ quality: 78, effort: 5 })
        .toFile(join(outputDirectory, `${stem}-${width}.webp`)),
    ]);
  }
}

process.stdout.write(`Built ${sources.length} images into ${outputDirectory}\n`);
