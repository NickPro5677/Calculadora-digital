# Calculadora digital

Calculadora web con UI de ingeniería, tres modos de uso y núcleo numérico en **Rust (WebAssembly)**. Pensada para el teléfono y el escritorio, sin instalar nada.

[![Pruebas](https://github.com/NickPro5677/Calculadora-digital/actions/workflows/test.yml/badge.svg)](https://github.com/NickPro5677/Calculadora-digital/actions/workflows/test.yml)
[![Licencia: MIT](https://img.shields.io/badge/licencia-MIT-green.svg)](LICENSE)

**Demo:** https://nickpro5677.github.io/Calculadora-digital/

<p>
  <img src="docs/captura-clara.png" alt="Modo básica, tema claro" width="220">
  <img src="docs/captura.png" alt="Modo básica, tema oscuro" width="220">
  <img src="docs/captura-cientifica.png" alt="Modo científica" width="220">
  <img src="docs/captura-ecuacion.png" alt="Modo ecuación" width="220">
</p>

## Para qué sirve

Hacer cuentas en el navegador: aritmética básica, funciones científicas y ecuaciones lineales de una variable. Tema claro/oscuro y preferencias que se recuerdan entre visitas.

## Funciones

### Modos

| Modo | Qué hace | Ejemplo |
|---|---|---|
| **Básica** | `+ − × /` encadenadas, `%`, `+/−` | `2 + 3 + 4 =` → `9` |
| **Científica** | Expresiones con `sin cos tan log ln √ xʸ π e`, paréntesis, DEG/RAD | `sin(90)` → `1` |
| **Ecuación** | Resuelve lineales en `x` y muestra el **paso a paso** | `2x+3=11` → `x = 4` |

Guía detallada: [docs/MODOS.md](docs/MODOS.md).

### Común a todos

- Errores claros (división por 0, dominio inválido, ecuación sin solución).
- Redondeo a 8 decimales (evita `0.1 + 0.2 = 0.30000000000000004`).
- Tema claro/oscuro, vibración en móviles compatibles, teclado físico.
- Historial de las últimas 50 operaciones en `localStorage`.

## Cómo usarla

**Teléfono:** abre la [demo](https://nickpro5677.github.io/Calculadora-digital/).

**Computadora:** clona el repo y abre `index.html` (doble clic). El WASM va embebido; no hace falta servidor.

```sh
git clone https://github.com/NickPro5677/Calculadora-digital.git
```

### Atajos de teclado

| Tecla | Acción |
|---|---|
| `0`–`9`, `.` o `,` | Número / decimal |
| `+` `-` `*` `/` | Operadores |
| `x` | Multiplica (básica/científica) o variable (ecuación) |
| `Enter` | Calcular / evaluar / **Resolver** (ecuación) |
| `=` | Igual; en ecuación inserta el `=` de la fórmula |
| `Backspace` | Borrar último carácter |
| `Escape` o `Supr` | Limpiar (C) |
| `%` | Porcentaje (básica) |
| `( ) ^` | Paréntesis y potencia (científica) |

## Estructura

```text
Calculadora-digital/
├── index.html                 # Página (GitHub Pages)
├── Cargo.toml                 # Workspace Rust
├── crates/calc-core/          # Núcleo: básica, sci, expr, linear
│   └── src/
│       ├── lib.rs             # API + ABI WASM
│       ├── sci.rs             # Trig, log, potencias, DEG/RAD
│       ├── expr.rs            # Evaluador de expresiones
│       └── linear.rs          # Ecuaciones ax+b=c
├── scripts/build-wasm.mjs     # Build Rust → src/pkg/
├── src/
│   ├── pkg/                   # WASM + puente embebido (generados)
│   ├── calc.js                # Puente JS ↔ WASM
│   ├── script.js              # Modos, teclados, tema, historial
│   └── style.css              # UI de ingeniería
├── tests/                     # Pruebas del puente (node --test)
├── docs/                      # Capturas, modos e historial
│   ├── MODOS.md
│   ├── HISTORIAL.md
│   └── captura*.png
└── .github/workflows/test.yml # CI
```

### Qué tocar al actualizar

| Cambio | Dónde |
|---|---|
| Cálculo / sci / ecuaciones | `crates/calc-core/src/*.rs` → `npm run build` |
| Modos y teclados | `src/script.js`, `index.html` |
| Estilos | `src/style.css` |
| Documentación | `README.md`, `docs/` |
| No editar a mano | `src/pkg/*` (se regeneran) |

## Tecnologías

- **UI:** HTML, CSS, JavaScript (IBM Plex Sans / Mono)
- **Núcleo:** Rust → WASM (`opt-level=3`, LTO, `panic=abort`), sin `wasm-bindgen`
- **Pruebas:** `cargo test` (núcleo) + `node --test` (puente)
- **CI / hosting:** GitHub Actions y GitHub Pages

## Historial en el navegador

Cada resultado se guarda en `localStorage` (`operationHistory`, máx. 50). En pantalla solo se ve la última operación. En la consola:

```js
JSON.parse(localStorage.getItem('operationHistory'))
```

Otras claves: `calculatorTheme`, `calculatorMode`, `calculatorAngle`. Detalle en [docs/HISTORIAL.md](docs/HISTORIAL.md).

## Desarrollo

Requisitos: Node 20+, Rust estable, target `wasm32-unknown-unknown`.

```bash
rustup target add wasm32-unknown-unknown
npm run build    # regenera src/pkg/
npm test         # cargo test + build + pruebas JS
```

## Documentación

| Documento | Contenido |
|---|---|
| [docs/MODOS.md](docs/MODOS.md) | Uso de Básica, Científica y Ecuación |
| [docs/HISTORIAL.md](docs/HISTORIAL.md) | Registro de PRs, etapas y `localStorage` |

## Qué aprendí

- DOM, eventos de clic/teclado y `localStorage`.
- Diseño responsive y tipografía técnica.
- Precisión de flotantes y redondeo.
- Separar núcleo Rust/WASM de la UI en JS.
- Evaluar expresiones y resolver ecuaciones lineales en el núcleo.

## Estado

Activo. Tres modos en producción (demo en GitHub Pages). Historial de PRs en [docs/HISTORIAL.md](docs/HISTORIAL.md). Sin *releases* etiquetadas todavía.

## Licencia

Distribuido bajo la licencia [MIT](LICENSE).
