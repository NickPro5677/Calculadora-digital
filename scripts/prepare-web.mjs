#!/usr/bin/env node
/**
 * Copia la app web estática a www/ (Capacitor) y a public/ (hosting).
 */
import { cpSync, mkdirSync, rmSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function stage(dest, label) {
  if (existsSync(dest)) rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });

  cpSync(join(root, 'index.html'), join(dest, 'index.html'));
  cpSync(join(root, 'src'), join(dest, 'src'), { recursive: true });
  cpSync(join(root, 'manifest.webmanifest'), join(dest, 'manifest.webmanifest'));
  cpSync(join(root, 'sw.js'), join(dest, 'sw.js'));
  for (const icon of ['icon-192.png', 'icon-512.png']) {
    const src = join(root, icon);
    if (existsSync(src)) cpSync(src, join(dest, icon));
  }

  const apk = join(root, 'docs', 'app', 'calculadora-digital.apk');
  if (existsSync(apk)) {
    const apkDestDir = join(dest, 'docs', 'app');
    mkdirSync(apkDestDir, { recursive: true });
    cpSync(apk, join(apkDestDir, 'calculadora-digital.apk'));
  }

  let html = readFileSync(join(dest, 'index.html'), 'utf8');
  if (!html.includes('manifest.webmanifest')) {
    html = html.replace(
      '</head>',
      '  <link rel="manifest" href="manifest.webmanifest">\n  <link rel="apple-touch-icon" href="icon-192.png">\n</head>'
    );
  }
  writeFileSync(join(dest, 'index.html'), html);
  console.log(`✓ ${label} listo`);
}

stage(join(root, 'www'), 'www/ (Capacitor / PWA)');
stage(join(root, 'public'), 'public/ (hosting)');
