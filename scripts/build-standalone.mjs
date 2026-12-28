import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const indexPath = path.join(publicDir, 'index.html');

let html = fs.readFileSync(indexPath, 'utf8');

// Inline stylesheet(s)
html = html.replace(
  /<link\s+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g,
  (_match, href) => {
    const clean = href.replace(/^\.?\//, '');
    const css = fs.readFileSync(path.join(publicDir, clean), 'utf8');
    return `<style>\n${css}\n</style>`;
  }
);

// Inline all JS scripts in exact order
const inlinedScripts = [];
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
console.log(`Wrote crisp standalone arcade bundle: the-fated-five.html & index.html (${kb} KB)`);
