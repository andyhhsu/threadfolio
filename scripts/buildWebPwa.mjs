import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..');
const outDir = path.join(rootDir, 'docs', 'app');
const appJsonPath = path.join(rootDir, 'app.json');
const originalAppJson = fs.readFileSync(appJsonPath, 'utf8');

console.log('1) Cleaning docs/app ...');
fs.rmSync(outDir, { recursive: true, force: true });

console.log('2) Exporting Expo Web bundle into docs/app (with temporary web-only baseUrl) ...');
const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
try {
  const parsedConfig = JSON.parse(originalAppJson);
  parsedConfig.expo = parsedConfig.expo || {};
  parsedConfig.expo.experiments = {
    ...(parsedConfig.expo.experiments || {}),
    baseUrl: '/threadfolio/app',
  };
  fs.writeFileSync(appJsonPath, JSON.stringify(parsedConfig, null, 2) + '\n', 'utf8');

  execSync(`${npxCmd} expo export --platform web --output-dir docs/app`, {
    cwd: rootDir,
    stdio: 'inherit',
    env: {
      ...process.env,
      EXPO_NO_TELEMETRY: '1',
      CI: '1',
    },
  });
} finally {
  // Always restore pure app.json so Android/iOS OTA builds never inherit Web baseUrl!
  fs.writeFileSync(appJsonPath, originalAppJson, 'utf8');
}

console.log('3) Injecting PWA metadata, Apple icons, and Noto TC fonts into docs/app/index.html ...');
const indexPath = path.join(outDir, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

html = html.replace(/<html[^>]*>/i, '<html lang="zh-Hant">');
html = html.replace(
  /<meta\s+name="viewport"[^>]*>/i,
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />'
);
html = html.replace(/<title>[\s\S]*?<\/title>/i, '<title>脆箋 — Threads 文章收藏</title>');

const pwaHeadTags = `
  <meta name="description" content="免登入、零廣告、純本機儲存的 Threads 專屬私人書籤與紙藝小夥伴，支援電腦桌面與 iPhone 主畫面安裝。" />
  <meta name="theme-color" content="#FAF7F2" media="(prefers-color-scheme: light)" />
  <meta name="theme-color" content="#161412" media="(prefers-color-scheme: dark)" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="脆箋" />
  <meta name="mobile-web-app-capable" content="yes" />
  <link rel="manifest" href="./manifest.json" />
  <link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png" />
  <link rel="icon" type="image/png" sizes="192x192" href="./icon-192.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@600;700&display=swap" rel="stylesheet" />
  <style>
    html, body {
      background-color: #FAF7F2;
      margin: 0;
      padding: 0;
      overscroll-behavior-y: none;
      -webkit-font-smoothing: antialiased;
    }
    @media (prefers-color-scheme: dark) {
      html, body { background-color: #161412; }
    }
  </style>
`;

html = html.replace('</head>', `${pwaHeadTags}\n</head>`);
fs.writeFileSync(indexPath, html, 'utf8');

console.log('4) Writing GitHub Pages SPA fallback docs/404.html ...');
const fallback404 = `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8" />
  <title>脆箋 — 重新導向中</title>
  <script>
    (function () {
      var p = window.location.pathname || '';
      if (p.indexOf('/threadfolio/app') === 0) {
        window.location.replace('/threadfolio/app/');
      } else {
        window.location.replace('/threadfolio/');
      }
    })();
  </script>
</head>
<body></body>
</html>
`;
fs.writeFileSync(path.join(rootDir, 'docs', '404.html'), fallback404, 'utf8');

console.log('Done! Web PWA ready in docs/app.');
