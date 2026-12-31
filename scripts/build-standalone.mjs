import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const indexPath = path.join(publicDir, 'index.html');
const manifestPath = path.join(publicDir, 'sprites', 'manifest.json');

let html = fs.readFileSync(indexPath, 'utf8');

// 1. Inline stylesheet(s)
html = html.replace(
  /<link\s+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,
  (_match, href) => {
    const clean = href.replace(/^\.?\//, '');
    const css = fs.readFileSync(path.join(publicDir, clean), 'utf8');
    return `<style>\n${css}\n</style>`;
  }
);

// 2. Embed all sprite PNGs as base64 data URIs inside manifest
const rawManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const embeddedManifest = {};
let spriteCount = 0;
for (const [heroId, anims] of Object.entries(rawManifest)) {
  embeddedManifest[heroId] = {};
  for (const [anim, meta] of Object.entries(anims)) {
    if (anim.startsWith('_')) {
      embeddedManifest[heroId][anim] = meta;
      continue;
    }
    const rel = meta.src.replace(/^\.?\//, '');
    const assetPath = path.join(publicDir, rel);
    const ext = path.extname(rel).toLowerCase();
    const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : ext === '.webp' ? 'image/webp' : 'image/png';
    const b64 = fs.readFileSync(assetPath).toString('base64');
    embeddedManifest[heroId][anim] = {
      ...meta,
      src: `data:${mime};base64,${b64}`,
    };
    spriteCount++;
  }
}

const manifestScript = `<script>\nwindow.FATED_EMBEDDED_MANIFEST = ${JSON.stringify(embeddedManifest)};\n</script>`;

// 3. Inline all JS scripts in exact order
const inlinedScripts = [manifestScript];
html = html.replace(
  /<script\s+src="([^"]+)"><\/script>/g,
  (_match, src) => {
    const clean = src.replace(/^\.?\//, '');
    const js = fs.readFileSync(path.join(publicDir, clean), 'utf8').replace(/<\/script>/gi, '<\\/script>');
    inlinedScripts.push(`<script>\n${js}\n</script>`);
    return '';
  }
);

html = html.replace('</body>', `${inlinedScripts.join('\n')}\n</body>`);

const standalonePath = path.join(rootDir, 'the-fated-five.html');
const rootIndexPath = path.join(rootDir, 'index.html');
fs.writeFileSync(standalonePath, html, 'utf8');
fs.writeFileSync(rootIndexPath, html, 'utf8');

const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`Wrote standalone arcade bundle with ${spriteCount} embedded sprites: the-fated-five.html & index.html (${kb} KB)`);
