#!/usr/bin/env node
/**
 * Compila calc-core a WASM (release) y genera el puente embebido en src/pkg/.
 * Así el navegador puede instanciar el módulo de forma síncrona (también con file://).
 *
 * Si cargo no está disponible o la compilación falla (p. ej. hosting sin target
 * wasm32), reutiliza los artefactos ya versionados en src/pkg/ para que
 * `npm run build` no falle.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  copyFileSync,
  existsSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'src', 'pkg');
const wasmOut = join(outDir, 'calc_core.wasm');
const bridgeOut = join(outDir, 'calc_core_wasm.js');
const wasmSrc = join(
  root,
  'target',
  'wasm32-unknown-unknown',
  'release',
  'calc_core.wasm'
);

mkdirSync(outDir, { recursive: true });

function cargoAvailable() {
  const probe = spawnSync('cargo', ['--version'], {
    cwd: root,
    encoding: 'utf8',
  });
  return probe.status === 0;
}

function writeBridgeFromWasm(wasmBytes) {
  const b64 = wasmBytes.toString('base64');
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
    byteLength: ${wasmBytes.length}
  };
});
`;
  writeFileSync(bridgeOut, bridge);
}

function useCommittedArtifacts(reason) {
  if (!existsSync(wasmOut) || !existsSync(bridgeOut)) {
    return false;
  }
  const wasm = readFileSync(wasmOut);
  // Regenera el puente desde el .wasm versionado para mantener coherencia.
  writeBridgeFromWasm(wasm);
  console.log(
    `✓ ${reason}: reutilizando WASM embebido (${wasm.length} bytes) en src/pkg/`
  );
  return true;
}

function compileWithCargo() {
  console.log('→ cargo build -p calc-core --release --target wasm32-unknown-unknown');
  execFileSync(
    'cargo',
    ['build', '-p', 'calc-core', '--release', '--target', 'wasm32-unknown-unknown'],
    { cwd: root, stdio: 'inherit' }
  );

  const wasm = readFileSync(wasmSrc);
  copyFileSync(wasmSrc, wasmOut);
  writeBridgeFromWasm(wasm);
  console.log(`✓ WASM ${wasm.length} bytes → src/pkg/calc_core.wasm`);
  console.log('✓ Puente embebido → src/pkg/calc_core_wasm.js');
}

function failMissingArtifacts(detail) {
  console.error(
    `✗ ${detail}\n` +
      '  Faltan src/pkg/calc_core.wasm + calc_core_wasm.js.\n' +
      '  Instala Rust (wasm32-unknown-unknown) o genera los artefactos en un entorno con cargo.'
  );
  process.exit(1);
}

if (cargoAvailable()) {
  try {
    compileWithCargo();
  } catch (err) {
    const msg = err && err.message ? err.message : String(err);
    console.warn(`⚠ cargo falló (${msg.split('\n')[0]}). Intentando artefactos versionados…`);
    if (!useCommittedArtifacts('Tras fallo de cargo')) {
      failMissingArtifacts('La compilación con cargo falló y no hay WASM versionado');
    }
  }
} else if (!useCommittedArtifacts('Sin cargo')) {
  failMissingArtifacts('No hay cargo');
}
