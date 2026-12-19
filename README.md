# ING-CALC · Calculadora de ingeniería

Instrumento de cálculo para ingeniería: aritmética, funciones científicas y álgebra lineal, con núcleo numérico en **Rust (WebAssembly)**. Pensada para el teléfono y el escritorio, sin instalar nada.

[![Pruebas](https://github.com/NickPro5677/Calculadora-digital/actions/workflows/test.yml/badge.svg)](https://github.com/NickPro5677/Calculadora-digital/actions/workflows/test.yml)
[![Licencia: MIT](https://img.shields.io/badge/licencia-MIT-green.svg)](LICENSE)

### Acceso

| Canal | Enlace |
|---|---|
| **Web (GitHub Pages)** | https://nickpro5677.github.io/Calculadora-digital/ |
| **APK Android (offline)** | [Descargar calculadora-digital.apk](docs/app/calculadora-digital.apk) · [instrucciones](docs/app/README.md) |

La web es instalable como **PWA** (Añadir a la pantalla de inicio) y cachea los archivos para usarla sin red. El APK lleva la app completa (UI + WASM) y funciona **sin conexión** tras instalarse.

<p>
  <img src="docs/captura-clara.png" alt="Modo aritmética, tema claro" width="220">
  <img src="docs/captura.png" alt="Modo aritmética, tema oscuro" width="220">
  <img src="docs/captura-cientifica.png" alt="Modo científica" width="220">
  <img src="docs/captura-ecuacion.png" alt="Modo álgebra" width="220">
</p>

## Para qué sirve

Hacer cuentas de ingeniería en el navegador o en Android: aritmética, funciones científicas y ecuaciones lineales de una variable (con paso a paso). Lectura tipo instrumento, bitácora de operaciones, tema claro/oscuro y preferencias que se recuerdan entre visitas.

## Funciones

### Modos

| Modo | Qué hace | Ejemplo |
|---|---|---|
| **Aritmética** | `+ − × /` encadenadas, `%`, `+/−` | `2 + 3 + 4 =` → `9` |
| **Científica** | Expresiones con `sin cos tan` + inversas/`sec csc cot`, `log ln √ xʸ π e`, DEG/RAD | `sin(90)` → `1` · `asin(1)` → `90` |
| **Álgebra** | Resuelve lineales en `x` y muestra el **paso a paso** | `2x+3=11` → `x = 4` |

Guía detallada: [docs/MODOS.md](docs/MODOS.md).

### Común a todos

- Errores claros (división por 0, dominio inválido, ecuación sin solución).
- Redondeo a 8 decimales (evita `0.1 + 0.2 = 0.30000000000000004`).
- Tema claro/oscuro, vibración en móviles compatibles, teclado físico.
- Bitácora visible de las últimas operaciones; historial de 50 entradas en `localStorage`.
- Notación de ingeniería en pantalla cuando el resultado es muy grande o muy pequeño.

## Cómo usarla

**Web en el teléfono o PC:** https://nickpro5677.github.io/Calculadora-digital/  
(desde el menú del navegador puedes instalarla / añadirla a inicio).

**APK Android:** descarga [calculadora-digital.apk](docs/app/calculadora-digital.apk) e instálalo (permite “orígenes desconocidos” si el sistema lo pide). Guía: [docs/app/README.md](docs/app/README.md).

**Computadora (local):** clona el repo y abre `index.html` (doble clic). El WASM va embebido.

```sh
git clone https://github.com/NickPro5677/Calculadora-digital.git
```

### Atajos de teclado

| Tecla | Acción |
|---|---|
| `0`–`9`, `.` o `,` | Número / decimal |
| `+` `-` `*` `/` | Operadores |
| `x` | Multiplica (aritmética/científica) o variable (álgebra) |
| `Enter` | Calcular / evaluar / **Resolver** (álgebra) |
| `=` | Igual; en álgebra inserta el `=` de la fórmula |
| `Backspace` | Borrar último carácter |
| `Escape` o `Supr` | Limpiar (C) |
| `%` | Porcentaje (aritmética) |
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
│   └── style.css              # UI de instrumento de ingeniería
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

Cada resultado se guarda en `localStorage` (`operationHistory`, máx. 50). La bitácora muestra las últimas operaciones y se puede vaciar. En la consola:

```js
JSON.parse(localStorage.getItem('operationHistory'))
```

Otras claves: `calculatorTheme`, `calculatorMode`, `calculatorAngle`. Detalle en [docs/HISTORIAL.md](docs/HISTORIAL.md).

## Desarrollo

Requisitos: Node 20+, Rust estable, target `wasm32-unknown-unknown`.

```bash
rustup target add wasm32-unknown-unknown
npm install
npm run build       # regenera src/pkg/
npm test            # cargo test + build + pruebas JS
npm run build:apk   # requiere Android SDK → docs/app/calculadora-digital.apk
```

## Documentación

| Documento | Contenido |
|---|---|
| [docs/MODOS.md](docs/MODOS.md) | Uso de Aritmética, Científica y Álgebra |
| [docs/HISTORIAL.md](docs/HISTORIAL.md) | Registro de PRs, etapas y `localStorage` |
| [docs/app/README.md](docs/app/README.md) | Descarga e instalación del APK |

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
