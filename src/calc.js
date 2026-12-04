// Puente hacia el núcleo Rust (WASM). Misma API pública que antes:
//   operar(a, op, b) → number | null
//   redondear(n) → number
// Más helpers opcionales usados por la UI.

(function (root) {
  'use strict';

  var OP = { '+': 0, '-': 1, '*': 2, '/': 3 };

  function loadWasmExports() {
    var payload = root.CALC_CORE_WASM;
    if ((!payload || !payload.bytes) && typeof require === 'function') {
      try {
        payload = require('./pkg/calc_core_wasm.js');
        root.CALC_CORE_WASM = payload;
      } catch (_) { /* se reporta abajo */ }
    }
    if (!payload || !payload.bytes) {
      throw new Error(
        'CALC_CORE_WASM no está cargado. Ejecuta `npm run build` y asegúrate de incluir src/pkg/calc_core_wasm.js antes que calc.js.'
      );
    }
    var mod = new WebAssembly.Module(payload.bytes);
    var instance = new WebAssembly.Instance(mod, {});
    return instance.exports;
  }

  var wasm = loadWasmExports();

  function nanToNull(n) {
    return Number.isNaN(n) ? null : n;
  }

  /** Hace la operación. Devuelve null si se divide entre cero o el op es inválido. */
  function operar(a, op, b) {
    var code = OP[op];
    if (code === undefined) return null;
    return nanToNull(wasm.calc_operar(a, code, b));
  }

  /** Redondea a 8 decimales (misma semántica que el núcleo Rust). */
  function redondear(n) {
    return wasm.calc_redondear(n);
  }

  /** Opera y redondea en un solo paso (útil para la UI). */
  function calcular(a, op, b) {
    if (typeof op !== 'string' || op.length !== 1) return null;
    return nanToNull(wasm.calc_calcular(a, op.charCodeAt(0), b));
  }

  function porcentaje(n) {
    return wasm.calc_porcentaje(n);
  }

  function cambiarSigno(n) {
    return wasm.calc_cambiar_signo(n);
  }

  var api = { operar: operar, redondear: redondear, calcular: calcular, porcentaje: porcentaje, cambiarSigno: cambiarSigno };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.operar = operar;
  root.redondear = redondear;
  root.calcular = calcular;
  root.porcentajeCore = porcentaje;
  root.cambiarSignoCore = cambiarSigno;
})(typeof globalThis !== 'undefined' ? globalThis : this);
