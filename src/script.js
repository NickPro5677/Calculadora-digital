// ==========================================
// ELEMENTOS DEL DOM
// ==========================================
const display = document.getElementById('display');
const history = document.getElementById('history');
const themeToggle = document.getElementById('themeToggle');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const operatorButtons = () => document.querySelectorAll('.btn.operator[data-op]');

// ==========================================
// VARIABLES GLOBALES
// ==========================================
let currentInput = '0';
let previousInput = '';
let operator = null;
let shouldResetDisplay = false;

// Historial de operaciones (solo se guarda en localStorage, no se muestra en la UI)
const MAX_HISTORY = 50;
let operationHistory = JSON.parse(localStorage.getItem('operationHistory')) || [];

const THEME_COLORS = { light: '#e8eef4', dark: '#0b1219' };
const OP_LABEL = { '+': '+', '-': '−', '*': '×', '/': '/' };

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

function setDisplayValue(value, { error = false, pulse = false } = {}) {
  display.classList.toggle('is-error', error);
  display.value = value;
  if (pulse && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    display.classList.remove('is-updating');
    // Reinicia la animación si ya estaba aplicada
    void display.offsetWidth;
    display.classList.add('is-updating');
  }
}

function syncActiveOperator(op) {
  operatorButtons().forEach((btn) => {
    btn.classList.toggle('is-active', Boolean(op) && btn.dataset.op === op);
  });
}

// ==========================================
// INICIALIZACIÓN - Cargar tema guardado
// ==========================================
window.addEventListener('load', () => {
  const savedTheme = localStorage.getItem('calculatorTheme');
  // Arranca en claro; solo se pone oscuro si la persona lo eligió antes
  const isDark = savedTheme === 'dark';
  document.body.classList.toggle('dark', isDark);
  syncThemeChrome(isDark);
});

// ==========================================
// EVENTOS - Tema claro/oscuro
// ==========================================
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  syncThemeChrome(isDark);
  localStorage.setItem('calculatorTheme', isDark ? 'dark' : 'light');
  navigator.vibrate?.(30);
});

// ==========================================
// FUNCIÓN: Agregar número/decimal al display
// ==========================================
/**
 * Agrega un valor (número o punto decimal) al input actual
 * @param {string} value - El valor a agregar (0-9, .)
 */
function appendToDisplay(value) {
  if (shouldResetDisplay || currentInput === '0') currentInput = '';
  shouldResetDisplay = false;

  if (value === '.' && currentInput.includes('.')) return;
  if (value === '.' && currentInput === '') currentInput = '0';

  currentInput += value;
  setDisplayValue(currentInput);
  navigator.vibrate?.(30);
}

// ==========================================
// FUNCIÓN: Limpiar todo (botón C)
// ==========================================
/**
 * Limpia el display, el historial y reinicia todas las variables
 */
function clearDisplay() {
  currentInput = '0';
  previousInput = '';
  operator = null;
  history.textContent = '';
  setDisplayValue('0');
  syncActiveOperator(null);
  navigator.vibrate?.(30);
}

// ==========================================
// FUNCIÓN: Eliminar último dígito (botón ⌫)
// ==========================================
/**
 * Elimina el último dígito del input actual
 */
function deleteLast() {
  currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : '0';
  if (currentInput === '-') currentInput = '0';
  setDisplayValue(currentInput);
  navigator.vibrate?.(30);
}

// ==========================================
// FUNCIÓN: Cambiar signo (+/−)
// ==========================================
/**
 * Cambia el signo del número actual (positivo a negativo y viceversa)
 */
function changeSign() {
  if (currentInput !== '0') {
    currentInput = cambiarSignoCore(parseFloat(currentInput)).toString();
    setDisplayValue(currentInput);
    navigator.vibrate?.(30);
  }
}

// ==========================================
// FUNCIÓN: Calcular porcentaje (%)
// ==========================================
/**
 * Convierte el número actual a su equivalente en porcentaje (divide entre 100)
 */
function percent() {
  currentInput = porcentajeCore(parseFloat(currentInput)).toString();
  setDisplayValue(currentInput, { pulse: true });
  navigator.vibrate?.(30);
}

// ==========================================
// FUNCIÓN: Establecer operador
// ==========================================
/**
 * Guarda el operador seleccionado y el input anterior
 * @param {string} op - El operador (+, -, *, /)
 */
function setOperator(op) {
  if (currentInput === '' || currentInput === '-') return;

  // Si ya hay una operación pendiente, la calcula primero (2 + 3 + → 5 +)
  if (operator && !shouldResetDisplay) calculate();

  previousInput = currentInput;
  operator = op;
  history.textContent = currentInput + ' ' + formatOp(op);
  shouldResetDisplay = true;
  syncActiveOperator(op);
  navigator.vibrate?.(30);
}

// ==========================================
// FUNCIÓN: Calcular resultado
// ==========================================
/**
 * Realiza la operación matemática y muestra el resultado
 */
function calculate() {
  if (!operator || shouldResetDisplay) return;

  let prev = parseFloat(previousInput);
  let current = parseFloat(currentInput);
  let result = calcular(prev, operator, current);

  if (result === null) {
    setDisplayValue('Error: División por 0', { error: true });
    currentInput = '0';
    operator = null;
    shouldResetDisplay = true;
    syncActiveOperator(null);
    navigator.vibrate?.(100);
    return;
  }

  const opLabel = formatOp(operator);
  const operation = `${previousInput} ${opLabel} ${currentInput} = ${result}`;
  operationHistory.push(operation);
  operationHistory = operationHistory.slice(-MAX_HISTORY);
  localStorage.setItem('operationHistory', JSON.stringify(operationHistory));

  history.textContent = previousInput + ' ' + opLabel + ' ' + currentInput + ' =';
  currentInput = result.toString();
  setDisplayValue(currentInput, { pulse: true });
  operator = null;
  shouldResetDisplay = true;
  syncActiveOperator(null);
  navigator.vibrate?.(30);
}

// ==========================================
// SOPORTE DE TECLADO
// ==========================================
document.addEventListener('keydown', (e) => {
  let key = e.key;
  if (key === ',') key = '.';
  if (key === 'x' || key === 'X') key = '*';

  let handled = true;

  if ((key >= '0' && key <= '9') || key === '.') appendToDisplay(key);
  else if (['+', '-', '*', '/'].includes(key)) setOperator(key);
  else if (key === 'Enter' || key === '=') calculate();
  else if (key === 'Backspace') deleteLast();
  else if (key === 'Escape' || key === 'Delete') clearDisplay();
  else if (key === '%') percent();
  else handled = false;

  if (handled) e.preventDefault();
});
