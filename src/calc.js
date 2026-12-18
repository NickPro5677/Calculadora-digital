// Puente hacia el núcleo Rust (WASM).
// API básica + científica + expresiones + ecuaciones lineales.

(function (root) {
  'use strict';

  var OP = { '+': 0, '-': 1, '*': 2, '/': 3 };
  var ERR = {
    0: null,
    1: 'parse',
    2: 'no_solution',
    3: 'infinite',
    4: 'math'
  };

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
  var memory = wasm.memory;
  var textEncoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;

  function nanToNull(n) {
    return Number.isNaN(n) ? null : n;
  }

  function lastError() {
    return ERR[wasm.calc_last_error()] || 'math';
  }

  function writeInput(str) {
    var bytes;
    if (textEncoder) {
      bytes = textEncoder.encode(String(str));
    } else {
      // Node sin TextEncoder global en contextos raros
      bytes = Buffer.from(String(str), 'utf8');
    }
    var cap = wasm.calc_input_capacity();
    if (bytes.length > cap) return false;
    var ptr = wasm.calc_input_ptr();
    var view = new Uint8Array(memory.buffer, ptr, cap);
    view.set(bytes);
    wasm.calc_set_input_len(bytes.length);
    return true;
  }

  function operar(a, op, b) {
    var code = OP[op];
    if (code === undefined) return null;
    return nanToNull(wasm.calc_operar(a, code, b));
  }

  function redondear(n) {
    return wasm.calc_redondear(n);
  }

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

  function sin(x) { return nanToNull(wasm.calc_sin(x)); }
  function cos(x) { return nanToNull(wasm.calc_cos(x)); }
  function tan(x) { return nanToNull(wasm.calc_tan(x)); }
  function asin(x) { return nanToNull(wasm.calc_asin(x)); }
  function acos(x) { return nanToNull(wasm.calc_acos(x)); }
  function atan(x) { return nanToNull(wasm.calc_atan(x)); }
  function sec(x) { return nanToNull(wasm.calc_sec(x)); }
  function csc(x) { return nanToNull(wasm.calc_csc(x)); }
  function cot(x) { return nanToNull(wasm.calc_cot(x)); }
  function log(x) { return nanToNull(wasm.calc_log10(x)); }
  function ln(x) { return nanToNull(wasm.calc_ln(x)); }
  function sqrt(x) { return nanToNull(wasm.calc_sqrt(x)); }
  function square(x) { return wasm.calc_square(x); }
  function inv(x) { return nanToNull(wasm.calc_inv(x)); }
  function pow(a, b) { return nanToNull(wasm.calc_pow(a, b)); }
  function pi() { return wasm.calc_pi(); }
  function e() { return wasm.calc_e(); }

  function setAngleMode(deg) {
    wasm.calc_set_angle_mode(deg ? 1 : 0);
  }

  function getAngleMode() {
    return wasm.calc_get_angle_mode() !== 0;
  }

  /** Evalúa expresión científica. Devuelve number | null. */
  function evalExpr(str) {
    if (!writeInput(str)) return null;
    return nanToNull(wasm.calc_eval_expr());
  }

  function readSteps() {
    var len = wasm.calc_steps_len();
    if (!len) return [];
    var ptr = wasm.calc_steps_ptr();
    var bytes = new Uint8Array(memory.buffer, ptr, len);
    var text;
    if (typeof TextDecoder !== 'undefined') {
      text = new TextDecoder('utf-8').decode(bytes);
    } else {
      text = Buffer.from(bytes).toString('utf8');
    }
    return text.split('\n').filter(function (line) { return line.length > 0; });
  }

  /**
   * Resuelve ecuación lineal. Devuelve { ok, x?, error?, steps }
   * error: 'parse' | 'no_solution' | 'infinite' | 'math'
   */
  function solveEquation(str) {
    if (!writeInput(str)) return { ok: false, error: 'parse', steps: [] };
    var x = wasm.calc_solve_equation();
    var steps = readSteps();
    if (!Number.isNaN(x)) return { ok: true, x: x, steps: steps };
    return { ok: false, error: lastError(), steps: steps };
  }

  function solveLinear(a, b, c) {
    var x = wasm.calc_solve_linear(a, b, c);
    if (!Number.isNaN(x)) return { ok: true, x: x };
    return { ok: false, error: lastError() };
  }

  var api = {
    operar: operar,
    redondear: redondear,
    calcular: calcular,
    porcentaje: porcentaje,
    cambiarSigno: cambiarSigno,
    sin: sin,
    cos: cos,
    tan: tan,
    asin: asin,
    acos: acos,
    atan: atan,
    sec: sec,
    csc: csc,
    cot: cot,
    log: log,
    ln: ln,
    sqrt: sqrt,
    square: square,
    inv: inv,
    pow: pow,
    pi: pi,
    e: e,
    setAngleMode: setAngleMode,
    getAngleMode: getAngleMode,
    evalExpr: evalExpr,
    solveEquation: solveEquation,
    solveLinear: solveLinear,
    lastError: lastError
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }

  root.operar = operar;
  root.redondear = redondear;
  root.calcular = calcular;
  root.porcentajeCore = porcentaje;
  root.cambiarSignoCore = cambiarSigno;
  root.calcSin = sin;
  root.calcCos = cos;
  root.calcTan = tan;
  root.calcAsin = asin;
  root.calcAcos = acos;
  root.calcAtan = atan;
  root.calcSec = sec;
  root.calcCsc = csc;
  root.calcCot = cot;
  root.calcLog = log;
  root.calcLn = ln;
  root.calcSqrt = sqrt;
  root.calcSquare = square;
  root.calcInv = inv;
  root.calcPow = pow;
  root.calcPi = pi;
  root.calcE = e;
  root.setAngleMode = setAngleMode;
  root.getAngleMode = getAngleMode;
  root.evalExpr = evalExpr;
  root.solveEquation = solveEquation;
  root.solveLinear = solveLinear;
})(typeof globalThis !== 'undefined' ? globalThis : this);
