import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'generate-standalone-bundle',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          try {
            const distDir = path.resolve(__dirname, 'dist');
            const distHtmlPath = path.resolve(distDir, 'index.html');
            if (!fs.existsSync(distHtmlPath)) return;
            let html = fs.readFileSync(distHtmlPath, 'utf8');

            // Inline CSS
            html = html.replace(/<link\s+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (match, href) => {
              const cssPath = path.resolve(distDir, href.replace(/^\.?\//, ''));
              if (fs.existsSync(cssPath)) {
                return `<style>\n${fs.readFileSync(cssPath, 'utf8')}\n</style>`;
              }
              return match;
            });

            // Inline JS modules
            html = html.replace(/<script\s+type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (match, src) => {
              const jsPath = path.resolve(distDir, src.replace(/^\.?\//, ''));
              if (fs.existsSync(jsPath)) {
                let js = fs.readFileSync(jsPath, 'utf8');
                const logoPngPath = path.resolve(__dirname, 'public/assets/mca-logo.png');
                if (fs.existsSync(logoPngPath)) {
                  const logoB64 = 'data:image/png;base64,' + fs.readFileSync(logoPngPath).toString('base64');
                  js = js.split('./assets/mca-logo.png').join(logoB64);
                  js = js.split('/assets/mca-logo.png').join(logoB64);
                }
                const gcashPngPath = path.resolve(__dirname, 'public/assets/aistudio/gcash_qr.png');
                if (fs.existsSync(gcashPngPath)) {
                  const gcashB64 = 'data:image/png;base64,' + fs.readFileSync(gcashPngPath).toString('base64');
                  js = js.split('./assets/aistudio/gcash_qr.png').join(gcashB64);
                  js = js.split('/assets/aistudio/gcash_qr.png').join(gcashB64);
                }
                return `<script type="module">\n${js}\n</script>`;
              }
              return match;
            });

            // Inline favicon
            const logoPngPath = path.resolve(__dirname, 'public/assets/mca-logo.png');
            if (fs.existsSync(logoPngPath)) {
              const logoB64 = 'data:image/png;base64,' + fs.readFileSync(logoPngPath).toString('base64');
              html = html.replace('href="./assets/mca-logo.png"', `href="${logoB64}"`);
              html = html.replace('href="/assets/mca-logo.png"', `href="${logoB64}"`);
            }

            if (!html.includes('id="mca-embedded-state"')) {
              html = html.replace('</head>', '<script id="mca-embedded-state" type="application/json">{}</script>\n<script id="mca-embedded-assets" type="application/json">{}</script>\n<script id="mca-embedded-data" type="application/json">{}</script>\n</head>');
            } else if (!html.includes('id="mca-embedded-assets"')) {
              html = html.replace('</head>', '<script id="mca-embedded-assets" type="application/json">{}</script>\n</head>');
            }

            const targets = [
              path.resolve(distDir, 'standalone.html'),
              path.resolve(__dirname, 'public/standalone.html'),
              path.resolve(__dirname, 'public/assets/aistudio/index_1cfb3589.html'),
              path.resolve(distDir, 'assets/aistudio/index_1cfb3589.html'),
            ];

            for (const target of targets) {
              const dir = path.dirname(target);
              if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
              fs.writeFileSync(target, html, 'utf8');
            }
          } catch (e) {
            console.error('Failed to generate standalone HTML:', e);
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
