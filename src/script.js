// ==========================================
// ELEMENTOS DEL DOM
// ==========================================
const calculator = document.getElementById('calculator');
const display = document.getElementById('display');
const history = document.getElementById('history');
const themeToggle = document.getElementById('themeToggle');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const angleToggle = document.getElementById('angleToggle');
const invToggle = document.getElementById('invToggle');
const readoutTag = document.getElementById('readoutTag');
const brandSpec = document.getElementById('brandSpec');
const statusMode = document.getElementById('statusMode');
const statusAngle = document.getElementById('statusAngle');
const modeHint = document.getElementById('modeHint');
const engReadout = document.getElementById('engReadout');
const invFlag = document.getElementById('invFlag');
const logList = document.getElementById('logList');
const logEmpty = document.getElementById('logEmpty');
const logClear = document.getElementById('logClear');
const padBasic = document.getElementById('padBasic');
const padSci = document.getElementById('padSci');
const padEq = document.getElementById('padEq');
const stepsPanel = document.getElementById('stepsPanel');
const stepsList = document.getElementById('stepsList');
const stepsClear = document.getElementById('stepsClear');
const modeButtons = () => document.querySelectorAll('.mode-btn');
const operatorButtons = () => document.querySelectorAll('.pad-basic .btn.operator[data-op]');
const trigButtons = () => document.querySelectorAll('.trig-btn');

// ==========================================
// ESTADO
// ==========================================
let mode = 'basic'; // basic | sci | eq
let currentInput = '0';
let previousInput = '';
let operator = null;
let shouldResetDisplay = false;
let exprBuffer = '';
let eqBuffer = '';
let angleDeg = true;
let invMode = false;

const MAX_HISTORY = 50;
let operationHistory = JSON.parse(localStorage.getItem('operationHistory')) || [];

const THEME_COLORS = { light: '#c4b49a', dark: '#0c1014' };
const OP_LABEL = { '+': '+', '-': '−', '*': '×', '/': '/' };
const MODE_META = {
  basic: { tag: 'OUT', spec: 'aritmética · 8 dec', code: 'ARIT', hint: 'Operaciones aritméticas encadenadas' },
  sci: { tag: 'EXPR', spec: 'científica · DEG/RAD', code: 'CIEN', hint: 'Expresiones, trigonometría y análisis' },
  eq: { tag: 'EQ', spec: 'álgebra · 1 variable', code: 'ALG', hint: 'Resuelve ax + b = c con procedimiento' }
};
const LOG_VISIBLE = 12;

function formatOp(op) {
  return OP_LABEL[op] || op;
}

function syncThemeChrome(isDark) {
  if (themeToggle) {
    themeToggle.setAttribute(
      'aria-label',
      isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'
    );
  }
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', isDark ? THEME_COLORS.dark : THEME_COLORS.light);
  }
}

function formatEngineering(value) {
  const raw = String(value).trim();
  if (!raw || raw === '-' || /[^\d.eE+\-]/.test(raw)) return '';
  const n = Number(raw);
  if (!Number.isFinite(n) || n === 0) return '';
  const abs = Math.abs(n);
  if (abs >= 1e-3 && abs < 1e6) return '';
  const exp = Math.floor(Math.log10(abs));
  const engExp = Math.floor(exp / 3) * 3;
  const mantissa = n / Math.pow(10, engExp);
  const shown = Number(mantissa.toPrecision(6)).toString();
  return shown + ' × 10^' + engExp;
}

function updateEngReadout(value, error) {
  if (!engReadout) return;
  const formatted = error ? '' : formatEngineering(value);
  if (!formatted) {
    engReadout.hidden = true;
    engReadout.textContent = '';
    return;
  }
  engReadout.hidden = false;
  engReadout.textContent = 'ENG  ' + formatted;
}

function setDisplayValue(value, { error = false, pulse = false } = {}) {
  display.classList.toggle('is-error', error);
  display.value = value;
  updateEngReadout(value, error);
  if (pulse && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    display.classList.remove('is-updating');
    void display.offsetWidth;
    display.classList.add('is-updating');
  }
}

function syncActiveOperator(op) {
  operatorButtons().forEach((btn) => {
    btn.classList.toggle('is-active', Boolean(op) && btn.dataset.op === op);
  });
}

function renderLog() {
  if (!logList) return;
  logList.innerHTML = '';
  const items = operationHistory.slice(-LOG_VISIBLE).reverse();
  items.forEach((entry) => {
    const li = document.createElement('li');
    li.textContent = entry;
    logList.appendChild(li);
  });
  if (logEmpty) logEmpty.hidden = items.length > 0;
}

function pushHistory(entry) {
  operationHistory.push(entry);
  operationHistory = operationHistory.slice(-MAX_HISTORY);
  localStorage.setItem('operationHistory', JSON.stringify(operationHistory));
  renderLog();
}

function vibrate(ms) {
  navigator.vibrate?.(ms);
}

function resetBasicState() {
  currentInput = '0';
  previousInput = '';
  operator = null;
  shouldResetDisplay = false;
  syncActiveOperator(null);
}

function clearStepsPanel() {
  if (!stepsPanel || !stepsList) return;
  stepsList.innerHTML = '';
  stepsPanel.hidden = true;
}

function showSteps(steps) {
  if (!stepsPanel || !stepsList) return;
  stepsList.innerHTML = '';
  if (!steps || !steps.length) {
    stepsPanel.hidden = true;
    return;
  }
  steps.forEach((line) => {
    const li = document.createElement('li');
    // Quita el prefijo "N. " si ya numeramos con <ol>
    li.textContent = line.replace(/^\d+\.\s*/, '');
    stepsList.appendChild(li);
  });
  stepsPanel.hidden = false;
}

function clearAll() {
  resetBasicState();
  exprBuffer = '';
  eqBuffer = '';
  history.textContent = '';
  clearStepsPanel();
  if (mode === 'basic') setDisplayValue('0');
  else if (mode === 'sci') setDisplayValue('0');
  else setDisplayValue('');
  vibrate(30);
}

function setMode(next) {
  mode = next;
  calculator.dataset.mode = next;
  localStorage.setItem('calculatorMode', next);

  padBasic.hidden = next !== 'basic';
  padSci.hidden = next !== 'sci';
  padEq.hidden = next !== 'eq';
  angleToggle.hidden = next !== 'sci';

  modeButtons().forEach((btn) => {
    const active = btn.dataset.mode === next;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  const meta = MODE_META[next];
  readoutTag.textContent = meta.tag;
  brandSpec.textContent = meta.spec;
  if (statusMode) statusMode.textContent = meta.code;
  if (modeHint) modeHint.textContent = meta.hint;
  if (statusAngle) statusAngle.textContent = next === 'sci' ? (angleDeg ? 'DEG' : 'RAD') : '—';
  if (invFlag) invFlag.hidden = !(next === 'sci' && invMode);

  history.textContent = '';
  resetBasicState();
  exprBuffer = '';
  eqBuffer = '';
  clearStepsPanel();
  if (next === 'eq') setDisplayValue('');
  else setDisplayValue('0');
}

function syncAngleUi() {
  setAngleMode(angleDeg);
  angleToggle.textContent = angleDeg ? 'DEG' : 'RAD';
  angleToggle.setAttribute('aria-pressed', angleDeg ? 'true' : 'false');
  if (statusAngle && mode === 'sci') statusAngle.textContent = angleDeg ? 'DEG' : 'RAD';
  localStorage.setItem('calculatorAngle', angleDeg ? 'deg' : 'rad');
}

function syncInvUi() {
  if (invToggle) {
    invToggle.classList.toggle('is-active', invMode);
    invToggle.setAttribute('aria-pressed', invMode ? 'true' : 'false');
  }
  trigButtons().forEach((btn) => {
    const fn = invMode ? btn.dataset.invFn : btn.dataset.fn;
    const label = invMode ? btn.dataset.invLabel : btn.dataset.label;
    if (!fn || !label) return;
    btn.dataset.v = fn + '(';
    btn.textContent = label;
  });
  if (invFlag) invFlag.hidden = !(mode === 'sci' && invMode);
}

// ==========================================
// MODO BÁSICO
// ==========================================
function appendDigit(value) {
  if (shouldResetDisplay || currentInput === '0') currentInput = '';
  shouldResetDisplay = false;
  if (value === '.' && currentInput.includes('.')) return;
  if (value === '.' && currentInput === '') currentInput = '0';
  currentInput += value;
  setDisplayValue(currentInput);
  vibrate(30);
}

function deleteLastBasic() {
  currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : '0';
  if (currentInput === '-') currentInput = '0';
  setDisplayValue(currentInput);
  vibrate(30);
}

function changeSign() {
  if (currentInput !== '0') {
    currentInput = cambiarSignoCore(parseFloat(currentInput)).toString();
    setDisplayValue(currentInput);
    vibrate(30);
  }
}

function percent() {
  currentInput = porcentajeCore(parseFloat(currentInput)).toString();
  setDisplayValue(currentInput, { pulse: true });
  vibrate(30);
}

function setOperator(op) {
  if (currentInput === '' || currentInput === '-') return;
  if (operator && !shouldResetDisplay) calculate();
  previousInput = currentInput;
  operator = op;
  history.textContent = currentInput + ' ' + formatOp(op);
  shouldResetDisplay = true;
  syncActiveOperator(op);
  vibrate(30);
}

function calculate() {
  if (!operator || shouldResetDisplay) return;
  const prev = parseFloat(previousInput);
  const current = parseFloat(currentInput);
  const result = calcular(prev, operator, current);

  if (result === null) {
    setDisplayValue('Error: División por 0', { error: true });
    currentInput = '0';
    operator = null;
    shouldResetDisplay = true;
    syncActiveOperator(null);
    vibrate(100);
    return;
  }

  const opLabel = formatOp(operator);
  pushHistory(`${previousInput} ${opLabel} ${currentInput} = ${result}`);
  history.textContent = previousInput + ' ' + opLabel + ' ' + currentInput + ' =';
  currentInput = result.toString();
  setDisplayValue(currentInput, { pulse: true });
  operator = null;
  shouldResetDisplay = true;
  syncActiveOperator(null);
  vibrate(30);
}

// ==========================================
// MODO CIENTÍFICO (expresión)
// ==========================================
function sciShow() {
  setDisplayValue(exprBuffer || '0');
}

function sciAppend(token) {
  if (shouldResetDisplay) {
    exprBuffer = '';
    shouldResetDisplay = false;
  }
  // Tras un resultado, un dígito empieza expresión nueva
  if (exprBuffer === '' && (token === '+' || token === '*' || token === '/' || token === '^' || token === ')')) {
    return;
  }
  exprBuffer += token;
  sciShow();
  vibrate(30);
}

function sciBack() {
  if (shouldResetDisplay) {
    exprBuffer = '';
    shouldResetDisplay = false;
  }
  exprBuffer = exprBuffer.slice(0, -1);
  sciShow();
  vibrate(30);
}

function sciWrap(kind) {
  // Envuelve el valor actual / buffer: sq(x) → (x)^2 via eval, o prepend fn
  if (kind === 'sq') {
    if (!exprBuffer) return;
    exprBuffer = '(' + exprBuffer + ')^2';
  } else if (kind === 'inv') {
    if (!exprBuffer) return;
    exprBuffer = '1/(' + exprBuffer + ')';
  }
  sciShow();
  vibrate(30);
}

function sciEval() {
  if (!exprBuffer) return;
  const result = evalExpr(exprBuffer);
  if (result === null) {
    setDisplayValue('Error', { error: true });
    shouldResetDisplay = true;
    vibrate(100);
    return;
  }
  history.textContent = exprBuffer + ' =';
  pushHistory(`${exprBuffer} = ${result}`);
  exprBuffer = String(result);
  setDisplayValue(exprBuffer, { pulse: true });
  shouldResetDisplay = true;
  vibrate(30);
}

// ==========================================
// MODO ECUACIÓN
// ==========================================
function eqShow() {
  setDisplayValue(eqBuffer);
}

function eqAppend(token) {
  if (shouldResetDisplay) {
    eqBuffer = '';
    shouldResetDisplay = false;
    history.textContent = '';
    clearStepsPanel();
  }
  // Un solo '=' en la ecuación
  if (token === '=' && eqBuffer.includes('=')) return;
  eqBuffer += token;
  eqShow();
  vibrate(30);
}

function eqBack() {
  if (shouldResetDisplay) {
    eqBuffer = '';
    shouldResetDisplay = false;
    history.textContent = '';
    clearStepsPanel();
  }
  eqBuffer = eqBuffer.slice(0, -1);
  eqShow();
  vibrate(30);
}

function eqSolve() {
  if (!eqBuffer || !eqBuffer.includes('=')) {
    setDisplayValue('Usa forma ax+b=c', { error: true });
    clearStepsPanel();
    vibrate(100);
    return;
  }
  const res = solveEquation(eqBuffer);
  showSteps(res.steps || []);
  if (!res.ok) {
    const msg =
      res.error === 'no_solution' ? 'Sin solución' :
      res.error === 'infinite' ? 'Infinitas soluciones' :
      res.error === 'parse' ? 'Ecuación inválida' :
      'Error';
    setDisplayValue(msg, { error: true });
    shouldResetDisplay = true;
    vibrate(100);
    return;
  }
  history.textContent = eqBuffer;
  pushHistory(`${eqBuffer} → x=${res.x}`);
  setDisplayValue('x = ' + res.x, { pulse: true });
  shouldResetDisplay = true;
  vibrate(30);
}

// ==========================================
// DESPACHO DE BOTONES
// ==========================================
function handleAction(act, v, btn) {
  switch (act) {
    case 'clear':
      clearAll();
      break;
    case 'back':
      if (mode === 'basic') deleteLastBasic();
      else if (mode === 'sci') sciBack();
      else eqBack();
      break;
    case 'digit':
      appendDigit(v);
      break;
    case 'op':
      setOperator(v);
      break;
    case 'eq':
      calculate();
      break;
    case 'percent':
      percent();
      break;
    case 'sign':
      changeSign();
      break;
    case 'sci-token':
      sciAppend(v);
      break;
    case 'sci-fn':
      sciAppend(v);
      break;
    case 'sci-wrap':
      sciWrap(v);
      break;
    case 'sci-inv':
      invMode = !invMode;
      syncInvUi();
      vibrate(20);
      break;
    case 'sci-eval':
      sciEval();
      break;
    case 'eq-token':
      eqAppend(v);
      break;
    case 'eq-solve':
      eqSolve();
      break;
    default:
      break;
  }
}

calculator.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-act]');
  if (!btn || !calculator.contains(btn)) return;
  handleAction(btn.dataset.act, btn.dataset.v, btn);
});

document.querySelector('.mode-bar').addEventListener('click', (e) => {
  const btn = e.target.closest('.mode-btn');
  if (!btn) return;
  setMode(btn.dataset.mode);
  vibrate(20);
});

angleToggle.addEventListener('click', () => {
  angleDeg = !angleDeg;
  syncAngleUi();
  vibrate(20);
});

if (stepsClear) {
  stepsClear.addEventListener('click', () => {
    clearStepsPanel();
    vibrate(20);
  });
}

if (logClear) {
  logClear.addEventListener('click', () => {
    operationHistory = [];
    localStorage.setItem('operationHistory', JSON.stringify(operationHistory));
    renderLog();
    vibrate(20);
  });
}

themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  syncThemeChrome(isDark);
  localStorage.setItem('calculatorTheme', isDark ? 'dark' : 'light');
  vibrate(30);
});

// ==========================================
// TECLADO
// ==========================================
document.addEventListener('keydown', (e) => {
  let key = e.key;
  if (key === ',') key = '.';

  let handled = true;

  if (mode === 'basic') {
    if (key === 'x' || key === 'X') key = '*';
    if ((key >= '0' && key <= '9') || key === '.') appendDigit(key);
    else if (['+', '-', '*', '/'].includes(key)) setOperator(key);
    else if (key === 'Enter' || key === '=') calculate();
    else if (key === 'Backspace') deleteLastBasic();
    else if (key === 'Escape' || key === 'Delete') clearAll();
    else if (key === '%') percent();
    else handled = false;
  } else if (mode === 'sci') {
    if (key === 'x' || key === 'X') key = '*';
    if ((key >= '0' && key <= '9') || key === '.' || key === '(' || key === ')' || key === '^') sciAppend(key);
    else if (['+', '-', '*', '/'].includes(key)) sciAppend(key);
    else if (key === 'Enter' || key === '=') sciEval();
    else if (key === 'Backspace') sciBack();
    else if (key === 'Escape' || key === 'Delete') clearAll();
    else handled = false;
  } else {
    // ecuación: x es la variable
    if ((key >= '0' && key <= '9') || key === '.' || key === '(' || key === ')' || key === 'x' || key === 'X') {
      eqAppend(key === 'X' ? 'x' : key);
    } else if (['+', '-', '*', '/'].includes(key)) eqAppend(key);
    else if (key === '=') eqAppend('=');
    else if (key === 'Enter') eqSolve();
    else if (key === 'Backspace') eqBack();
    else if (key === 'Escape' || key === 'Delete') clearAll();
    else handled = false;
  }

  if (handled) e.preventDefault();
});

// ==========================================
// INIT
// ==========================================
window.addEventListener('load', () => {
  const savedTheme = localStorage.getItem('calculatorTheme');
  const isDark = savedTheme === 'dark';
  document.body.classList.toggle('dark', isDark);
  syncThemeChrome(isDark);

  angleDeg = localStorage.getItem('calculatorAngle') !== 'rad';
  syncAngleUi();
  invMode = false;
  syncInvUi();

  renderLog();

  const savedMode = localStorage.getItem('calculatorMode');
  setMode(savedMode === 'sci' || savedMode === 'eq' ? savedMode : 'basic');

  // En la app nativa el APK ya está instalado; oculta el enlace de descarga.
  const apkLink = document.getElementById('apkLink');
  if (apkLink && (window.Capacitor || location.protocol === 'capacitor:')) {
    apkLink.hidden = true;
  }
});
