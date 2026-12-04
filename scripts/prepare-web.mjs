#!/usr/bin/env node
/**
 * Copia los archivos de la app web a www/ (Capacitor / empaquetado offline).
 */
import { cpSync, mkdirSync, rmSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const www = join(root, 'www');

if (existsSync(www)) rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });

cpSync(join(root, 'index.html'), join(www, 'index.html'));
cpSync(join(root, 'src'), join(www, 'src'), { recursive: true });
cpSync(join(root, 'manifest.webmanifest'), join(www, 'manifest.webmanifest'));
cpSync(join(root, 'sw.js'), join(www, 'sw.js'));
if (existsSync(join(root, 'icon-192.png'))) {
  cpSync(join(root, 'icon-192.png'), join(www, 'icon-192.png'));
}
if (existsSync(join(root, 'icon-512.png'))) {
  cpSync(join(root, 'icon-512.png'), join(www, 'icon-512.png'));
}

// Asegura rutas relativas (GitHub Pages + file:// + Capacitor)
let html = readFileSync(join(www, 'index.html'), 'utf8');
if (!html.includes('manifest.webmanifest')) {
  html = html.replace(
    '</head>',
    '  <link rel="manifest" href="manifest.webmanifest">\n  <link rel="apple-touch-icon" href="icon-192.png">\n</head>'
  );
}
writeFileSync(join(www, 'index.html'), html);

console.log('✓ www/ listo para Capacitor / PWA');
