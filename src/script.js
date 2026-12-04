// ==========================================
// ELEMENTOS DEL DOM
// ==========================================
const display = document.getElementById('display');
const history = document.getElementById('history');
const themeToggle = document.getElementById('themeToggle');

// ==========================================
// VARIABLES GLOBALES
// ==========================================
let currentInput = '0';
let previousInput = '';
let operator = null;
let shouldResetDisplay = false;

// ✨ Historial de operaciones (solo se guarda en localStorage, no se muestra en la UI)
const MAX_HISTORY = 50;
let operationHistory = JSON.parse(localStorage.getItem('operationHistory')) || [];

// ==========================================
// INICIALIZACIÓN - Cargar tema guardado
// ==========================================
window.addEventListener('load', () => {
  const savedTheme = localStorage.getItem('calculatorTheme');
  // Ahora arranca en claro; solo se pone oscuro si la persona lo eligió antes
  if (savedTheme === 'dark') {
    document.body.classList.add('dark');
    themeToggle.textContent = '☀️';
  }
});

// ==========================================
// EVENTOS - Tema claro/oscuro
// ==========================================
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  themeToggle.textContent = isDark ? '☀️' : '🌙';
  
  // ✨ Guardar preferencia de tema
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
  // ✨ VALIDACIÓN: Evita múltiples decimales en el mismo número
  // Si debe resetear o es el primer dígito
  if (shouldResetDisplay || currentInput === '0') currentInput = '';
  shouldResetDisplay = false;

  // ✨ VALIDACIÓN: Evita múltiples decimales en el mismo número
  if (value === '.' && currentInput.includes('.')) return;
  if (value === '.' && currentInput === '') currentInput = '0';
  
  // Agregar el valor
  currentInput += value;
  display.value = currentInput;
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
  display.value = '0';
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
  display.value = currentInput;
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
    // Núcleo Rust (WASM): cambiar_signo
    currentInput = cambiarSignoCore(parseFloat(currentInput)).toString();
    display.value = currentInput;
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
  // Núcleo Rust (WASM): porcentaje + redondeo a 8 decimales
  currentInput = porcentajeCore(parseFloat(currentInput)).toString();
  display.value = currentInput;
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
  // Validación: no permite operador si el input está vacío o es solo un guion
  if (currentInput === '' || currentInput === '-') return;

  // Si ya hay una operación pendiente, la calcula primero (2 + 3 + → 5 +)
  if (operator && !shouldResetDisplay) calculate();

  previousInput = currentInput;
  operator = op;
  history.textContent = currentInput + ' ' + op;
  shouldResetDisplay = true;
  navigator.vibrate?.(30);
}

// ==========================================
// FUNCIÓN: Calcular resultado
// ==========================================
/**
 * Realiza la operación matemática y muestra el resultado
 */
function calculate() {
  // Validación: no calcula si no hay operador establecido
  if (!operator || shouldResetDisplay) return;

  let prev = parseFloat(previousInput);
  let current = parseFloat(currentInput);
  // Núcleo Rust (WASM): operar + redondear en un solo paso
  let result = calcular(prev, operator, current);

  // ✨ Validación especial para división por cero (calcular/operar devuelve null)
  if (result === null) {
    display.value = 'Error: División por 0';
    currentInput = '0';
    operator = null;
    shouldResetDisplay = true;
    navigator.vibrate?.(100); // Vibración más larga para indicar error
    return; // Detiene la operación
  }
  
  // ✨ Guardar operación en historial persistente
  const operation = `${previousInput} ${operator} ${currentInput} = ${result}`;
  operationHistory.push(operation);
  operationHistory = operationHistory.slice(-MAX_HISTORY);
  localStorage.setItem('operationHistory', JSON.stringify(operationHistory));
  
  // Mostrar resultado final
  history.textContent = previousInput + ' ' + operator + ' ' + currentInput + ' =';
  currentInput = result.toString();
  display.value = currentInput;
  operator = null;
  shouldResetDisplay = true;
  navigator.vibrate?.(30);
}

// ==========================================
// SOPORTE DE TECLADO
// ==========================================
/**
 * Permite usar el teclado de la computadora para operar la calculadora
 * Teclas soportadas:
 * - Números: 0-9
 * - Operadores: +, -, *, /
 * - Enter o =: Calcular resultado
 * - Backspace: Eliminar último dígito
 * - Escape o Supr: Limpiar todo
 * - Coma (,) también sirve como punto, y x como multiplicar
 * - %: Calcular porcentaje
 */
document.addEventListener('keydown', (e) => {
  // Teclados en español: la coma sirve como punto decimal y la x como multiplicar
  let key = e.key;
  if (key === ',') key = '.';
  if (key === 'x' || key === 'X') key = '*';

  let handled = true; // ¿esta tecla es de la calculadora?

  if ((key >= '0' && key <= '9') || key === '.') appendToDisplay(key);
  else if (['+', '-', '*', '/'].includes(key)) setOperator(key);
  else if (key === 'Enter' || key === '=') calculate();
  else if (key === 'Backspace') deleteLast();
  else if (key === 'Escape' || key === 'Delete') clearDisplay();
  else if (key === '%') percent();
  else handled = false;

  // Si la tecla era nuestra, el navegador no hace su acción normal.
  // Así Enter no vuelve a "pulsar" el último botón tocado
  // y "/" no abre la búsqueda rápida de Firefox.
  if (handled) e.preventDefault();
});
