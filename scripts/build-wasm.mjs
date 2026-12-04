#!/usr/bin/env node
/**
 * Compila calc-core a WASM (release) y genera el puente embebido en src/pkg/.
 * Así el navegador puede instanciar el módulo de forma síncrona (también con file://).
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'src', 'pkg');
const wasmSrc = join(
  root,
  'target',
  'wasm32-unknown-unknown',
  'release',
  'calc_core.wasm'
);

mkdirSync(outDir, { recursive: true });

console.log('→ cargo build -p calc-core --release --target wasm32-unknown-unknown');
execFileSync(
  'cargo',
  ['build', '-p', 'calc-core', '--release', '--target', 'wasm32-unknown-unknown'],
  { cwd: root, stdio: 'inherit' }
);

const wasm = readFileSync(wasmSrc);
copyFileSync(wasmSrc, join(outDir, 'calc_core.wasm'));

const b64 = wasm.toString('base64');
const bridge = `/* Generado por scripts/build-wasm.mjs — no editar a mano. */
/* eslint-disable */
(function (root, factory) {
  var payload = factory();
  root.CALC_CORE_WASM = payload;
  if (typeof module === 'object' && module.exports) {
    module.exports = payload;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var BASE64 = ${JSON.stringify(b64)};
  function decodeBase64(b64) {
    if (typeof Buffer !== 'undefined') {
      return new Uint8Array(Buffer.from(b64, 'base64'));
    }
    var bin = atob(b64);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  return {
    bytes: decodeBase64(BASE64),
    byteLength: ${wasm.length}
  };
});
`;

writeFileSync(join(outDir, 'calc_core_wasm.js'), bridge);
console.log(`✓ WASM ${wasm.length} bytes → src/pkg/calc_core.wasm`);
console.log('✓ Puente embebido → src/pkg/calc_core_wasm.js');
