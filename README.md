# Calculadora digital

Calculadora web hecha con HTML, CSS, JavaScript y un núcleo numérico en **Rust (WASM)**, pensada para usarse con comodidad desde el teléfono.

[![Pruebas](https://github.com/NickPro5677/Calculadora-digital/actions/workflows/test.yml/badge.svg)](https://github.com/NickPro5677/Calculadora-digital/actions/workflows/test.yml)
[![Licencia: MIT](https://img.shields.io/badge/licencia-MIT-green.svg)](LICENSE)

**Demo:** https://nickpro5677.github.io/Calculadora-digital/

<p>
  <img src="docs/captura.png" alt="Calculadora en un teléfono, tema oscuro" width="260">
  <img src="docs/captura-clara.png" alt="Calculadora en un teléfono, tema claro" width="260">
</p>

## Para qué sirve

Hacer cuentas básicas en el navegador, con tema claro u oscuro, y sin instalar nada.

## Funciones

Tres modos (selector en la calculadora):

- **Básica:** suma, resta, multiplicación y división encadenadas (`2 + 3 + 4 =` → `9`), %, ±, decimales.
- **Científica:** teclado con `sin`, `cos`, `tan`, `log`, `ln`, `√`, `xʸ`, `π`, `e`, paréntesis y DEG/RAD; evalúa expresiones (`(2+3)*4`, `sin(90)`).
- **Ecuación:** resuelve lineales de una variable, p. ej. `2x+3=11` → `x = 4`.

Común a todos:

- Aviso claro al dividir entre cero / dominio inválido.
- Resultados redondeados a 8 decimales (evita `0.1 + 0.2 = 0.30000000000000004`).
- Tema claro/oscuro, última operación en pantalla, vibración y teclado físico.

## Cómo usarla

**Desde el teléfono:** abre la [demo](https://nickpro5677.github.io/Calculadora-digital/) en el navegador. No hay que instalar nada.

**En una computadora:** descarga o clona el repositorio y abre `index.html` en el navegador (doble clic). No hace falta servidor: el WASM va embebido.

```sh
git clone https://github.com/NickPro5677/Calculadora-digital.git
```

### Atajos de teclado

| Tecla | Acción |
|---|---|
| `0`–`9`, `.` o `,` | Escribir número / decimal |
| `+` `-` `*` `/` | Operadores (`x` multiplica en básica/científica; en ecuación es la variable) |
| `Enter` o `=` | Calcular / evaluar / en ecuación inserta `=` (Enter resuelve) |
| `Backspace` | Borrar último dígito |
| `Escape` o `Supr` | Limpiar todo (C) |
| `%` | Porcentaje (modo básica) |
| `( ) ^` | Paréntesis y potencia (modo científica) |

## Estructura de archivos

```text
Calculadora-digital/
├── index.html                 # La página (GitHub Pages)
├── crates/calc-core/          # Núcleo Rust: básica, sci, expr, ecuaciones
├── scripts/build-wasm.mjs     # Compila Rust → WASM y genera el puente JS
├── src/
│   ├── pkg/                   # Artefactos WASM generados (commiteados)
│   ├── calc.js                # Puente JS → exports WASM
│   ├── script.js              # Modos, teclados, tema e historial
│   └── style.css              # Diseño y modo responsive
├── tests/                     # Pruebas del puente con node --test
└── .github/workflows/         # CI: cargo test + build WASM + pruebas JS
```

### Qué tocar al actualizar

| Cambio | Dónde |
|---|---|
| Cálculo / sci / ecuaciones | `crates/calc-core/src/{lib,sci,expr,linear}.rs` → `npm run build` |
| Modos y teclados | `src/script.js`, `index.html` |
| Estilos | `src/style.css` |
| No editar a mano | `src/pkg/*` (se regeneran) |

## Tecnologías

- HTML, CSS y JavaScript para la UI
- Rust → WebAssembly para el núcleo numérico (`opt-level=3`, LTO, `panic=abort`)
- `cargo test` + `node --test` en CI
- GitHub Pages

## Historial guardado

Cada operación calculada se guarda en `localStorage` (clave `operationHistory`), limitado a las últimas 50. Ese historial no se muestra en la interfaz; en pantalla solo aparece la última operación. Para verlo, abre la consola del navegador y ejecuta:

```js
JSON.parse(localStorage.getItem('operationHistory'))
```

## Qué aprendí

- A manipular el DOM: leer y cambiar lo que se ve en pantalla desde JavaScript.
- A usar eventos de clic y de teclado para que la calculadora responda.
- A guardar datos en el navegador con `localStorage` (el tema y el historial).
- A hacer un diseño responsive con CSS para que funcione bien en el teléfono.
- Que los números flotantes no son exactos (`0.1 + 0.2`) y cómo redondear el resultado.
- A separar el núcleo numérico en Rust/WASM y dejar la UI en JS para iterar más rápido.

## Desarrollo

Requisitos: Node 20+, Rust estable y el target `wasm32-unknown-unknown`.

```bash
rustup target add wasm32-unknown-unknown
npm run build          # compila el núcleo y regenera src/pkg/
npm test               # cargo test + build + pruebas del puente JS
```

## Estado

Activo. No hay issues abiertos ni *releases* publicadas.

## Licencia

Distribuido bajo la licencia [MIT](LICENSE).
