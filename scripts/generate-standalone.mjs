import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');
const distHtmlPath = path.resolve(distDir, 'index.html');

if (!fs.existsSync(distHtmlPath)) {
  console.log('[standalone] dist/index.html not found, skipping standalone generation.');
  process.exit(0);
}

let html = fs.readFileSync(distHtmlPath, 'utf8');

// Inline all CSS files
html = html.replace(/<link\s+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (match, href) => {
  const cssPath = path.resolve(distDir, href.replace(/^\.?\//, ''));
  if (fs.existsSync(cssPath)) {
    const css = fs.readFileSync(cssPath, 'utf8');
    return `<style>\n${css}\n</style>`;
  }
  return match;
});

// Inline all JS modules
html = html.replace(/<script\s+type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (match, src) => {
  const jsPath = path.resolve(distDir, src.replace(/^\.?\//, ''));
  if (fs.existsSync(jsPath)) {
    let js = fs.readFileSync(jsPath, 'utf8');
    // Also inline base64 for logo and gcash qr inside JS if found
    const logoPngPath = path.resolve(rootDir, 'public/assets/mca-logo.png');
    if (fs.existsSync(logoPngPath)) {
      const logoB64 = 'data:image/png;base64,' + fs.readFileSync(logoPngPath).toString('base64');
      js = js.split('./assets/mca-logo.png').join(logoB64);
      js = js.split('/assets/mca-logo.png').join(logoB64);
    }
    const gcashPngPath = path.resolve(rootDir, 'public/assets/aistudio/gcash_qr.png');
    if (fs.existsSync(gcashPngPath)) {
      const gcashB64 = 'data:image/png;base64,' + fs.readFileSync(gcashPngPath).toString('base64');
      js = js.split('./assets/aistudio/gcash_qr.png').join(gcashB64);
      js = js.split('/assets/aistudio/gcash_qr.png').join(gcashB64);
    }
    js = js.split('</script>').join('<\\/script>');
    return `<script type="module">\n${js}\n</script>`;
  }
  return match;
});

// Inline favicon as base64
const logoPngPath = path.resolve(rootDir, 'public/assets/mca-logo.png');
if (fs.existsSync(logoPngPath)) {
  const logoB64 = 'data:image/png;base64,' + fs.readFileSync(logoPngPath).toString('base64');
  html = html.replace('href="./assets/mca-logo.png"', `href="${logoB64}"`);
  html = html.replace('href="/assets/mca-logo.png"', `href="${logoB64}"`);
}

// Add embedded state placeholders in <head>
if (!html.includes('id="mca-embedded-state"')) {
  html = html.replace(
    '</head>',
    '<script id="mca-embedded-state" type="application/json">{}</script>\n<script id="mca-embedded-assets" type="application/json">{}</script>\n<script id="mca-embedded-data" type="application/json">{}</script>\n</head>'
  );
} else if (!html.includes('id="mca-embedded-assets"')) {
  html = html.replace(
    '</head>',
    '<script id="mca-embedded-assets" type="application/json">{}</script>\n</head>'
  );
}

// Write to targets
const targets = [
  path.resolve(distDir, 'standalone.html'),
  path.resolve(rootDir, 'public/standalone.html'),
  path.resolve(rootDir, 'public/assets/aistudio/index_1cfb3589.html'),
  path.resolve(distDir, 'assets/aistudio/index_1cfb3589.html'),
];

for (const target of targets) {
  try {
    const dir = path.dirname(target);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(target, html, 'utf8');
    console.log(`[standalone] Generated: ${target} (${Math.round(html.length / 1024)} KB)`);
  } catch (err) {
    console.error(`[standalone] Failed to write ${target}:`, err);
  }
}
