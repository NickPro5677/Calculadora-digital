const test = require('node:test');
const assert = require('node:assert');

require('../src/pkg/calc_core_wasm.js');
const {
  operar,
  redondear,
  calcular,
  porcentaje,
  cambiarSigno,
  sin,
  cos,
  sqrt,
  pow,
  setAngleMode,
  evalExpr,
  solveEquation,
  solveLinear,
} = require('../src/calc.js');

test('suma, resta, multiplicación y división', () => {
  assert.strictEqual(operar(2, '+', 3), 5);
  assert.strictEqual(operar(9, '-', 4), 5);
  assert.strictEqual(operar(6, '*', 7), 42);
  assert.strictEqual(operar(8, '/', 2), 4);
});

test('dividir entre cero devuelve null', () => {
  assert.strictEqual(operar(8, '/', 0), null);
});

test('0.1 + 0.2 redondeado da 0.3', () => {
  assert.strictEqual(redondear(operar(0.1, '+', 0.2)), 0.3);
});

test('números negativos', () => {
  assert.strictEqual(operar(-5, '+', 3), -2);
  assert.strictEqual(operar(-2, '*', -3), 6);
});

test('cero dividido entre un número da 0', () => {
  assert.strictEqual(operar(0, '/', 5), 0);
});

test('un operador desconocido devuelve null', () => {
  assert.strictEqual(operar(2, '%', 3), null);
});

test('decimales largos se cortan en 8 cifras', () => {
  assert.strictEqual(redondear(operar(1, '/', 3)), 0.33333333);
  assert.strictEqual(redondear(operar(2, '/', 3)), 0.66666667);
});

test('redondear también funciona con negativos', () => {
  assert.strictEqual(redondear(-0.1 - 0.2), -0.3);
});

test('calcular opera y redondea en un paso', () => {
  assert.strictEqual(calcular(0.1, '+', 0.2), 0.3);
  assert.strictEqual(calcular(8, '/', 0), null);
});

test('porcentaje y cambio de signo (núcleo Rust)', () => {
  assert.strictEqual(porcentaje(50), 0.5);
  assert.strictEqual(cambiarSigno(7), -7);
});

test('funciones científicas DEG', () => {
  setAngleMode(true);
  assert.strictEqual(sin(90), 1);
  assert.strictEqual(cos(0), 1);
  assert.strictEqual(sqrt(16), 4);
  assert.strictEqual(pow(2, 3), 8);
  assert.strictEqual(sqrt(-1), null);
});

test('evalExpr con paréntesis y potencia', () => {
  setAngleMode(true);
  assert.strictEqual(evalExpr('(2+3)*4'), 20);
  assert.strictEqual(evalExpr('2^3'), 8);
  assert.strictEqual(evalExpr('sin(90)'), 1);
  assert.strictEqual(evalExpr('0.1+0.2'), 0.3);
  assert.strictEqual(evalExpr('1/0'), null);
});

test('ecuación lineal 2x+3=11', () => {
  const r = solveEquation('2x+3=11');
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.x, 4);
  assert.ok(Array.isArray(r.steps) && r.steps.length >= 5);
  assert.match(r.steps[0], /2x\+3=11/);
  assert.match(r.steps[r.steps.length - 1], /x = 4/);
});

test('ecuación 3x=9 y -x/2+1=5', () => {
  assert.strictEqual(solveEquation('3x=9').x, 3);
  assert.strictEqual(solveEquation('-x/2+1=5').x, -8);
});

test('ecuación sin solución / infinitas / parse', () => {
  assert.strictEqual(solveEquation('2=3').error, 'no_solution');
  assert.strictEqual(solveEquation('2=2').error, 'infinite');
  assert.strictEqual(solveEquation('2x+').error, 'parse');
});

test('solveLinear por coeficientes', () => {
  assert.deepStrictEqual(solveLinear(2, 3, 11), { ok: true, x: 4 });
});
