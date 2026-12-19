# Historial del proyecto

Registro de cambios relevantes y pull requests mergeados en [Calculadora-digital](https://github.com/NickPro5677/Calculadora-digital).

## Estado actual (main)

- **Versión funcional:** calculadora de ingeniería con tres modos (Aritmética, Científica, Álgebra), paso a paso, bitácora, PWA y APK Android offline.
- **Núcleo:** Rust → WebAssembly (`crates/calc-core`), UI en HTML/CSS/JS, empaquetado con Capacitor.
- **Web:** https://nickpro5677.github.io/Calculadora-digital/
- **APK:** [docs/app/calculadora-digital.apk](./app/calculadora-digital.apk)
- **Licencia:** MIT
- **CI:** GitHub Actions (`npm test` = `cargo test` + build WASM + pruebas JS)

## Pull requests mergeados

Ordenados del más reciente al más antiguo.

| # | Título | Rama | Fecha (UTC) |
|---|---|---|---|
| [#16](https://github.com/NickPro5677/Calculadora-digital/pull/16) | Paso a paso en ecuaciones lineales | `cursor/ecuacion-paso-a-paso-8f22` | 2026-12-04 |
| [#15](https://github.com/NickPro5677/Calculadora-digital/pull/15) | Docs: README y registros al día | `cursor/docs-actualizacion-8f22` | 2026-12-04 |
| [#14](https://github.com/NickPro5677/Calculadora-digital/pull/14) | Modo científico y ecuaciones lineales (1 variable) | `cursor/modo-cientifico-ecuaciones-8f22` | 2026-12-04 |
| [#13](https://github.com/NickPro5677/Calculadora-digital/pull/13) | UI de ingeniería moderna para la calculadora | `cursor/ui-ingenieria-moderna-8f22` | 2026-12-04 |
| [#12](https://github.com/NickPro5677/Calculadora-digital/pull/12) | Núcleo numérico en Rust/WASM (UI en JS) | `cursor/calc-core-rust-8f22` | 2026-12-04 |
| [#11](https://github.com/NickPro5677/Calculadora-digital/pull/11) | Docs: README más claro y completo | `docs/readme-2026-11-23` | 2026-11-24 |
| [#10](https://github.com/NickPro5677/Calculadora-digital/pull/10) | La calculadora abre en tema claro | `feat/abrir-en-claro` | 2026-10-24 |
| [#9](https://github.com/NickPro5677/Calculadora-digital/pull/9) | Estilo claro (2/2): pantalla, botones, tema oscuro | `style/componentes` | 2026-10-24 |
| [#8](https://github.com/NickPro5677/Calculadora-digital/pull/8) | Estilo claro (1/2): colores, fondo y tipografía | `style/tokens-base` | 2026-10-24 |
| [#7](https://github.com/NickPro5677/Calculadora-digital/pull/7) | Estructura `src/` y capturas móviles | `chore/estructura-src` | 2026-10-24 |
| [#6](https://github.com/NickPro5677/Calculadora-digital/pull/6) | Teclado y accesibilidad (Enter, coma, x, Supr) | `feat/teclado-accesibilidad` | 2026-10-24 |
| [#5](https://github.com/NickPro5677/Calculadora-digital/pull/5) | Más pruebas de casos límite | `test/mas-casos` | 2026-10-24 |
| [#4](https://github.com/NickPro5677/Calculadora-digital/pull/4) | Separa lógica en `calc.js` y agrega CI | `test/logica-y-ci` | 2026-10-22 |
| [#3](https://github.com/NickPro5677/Calculadora-digital/pull/3) | README profesional | `docs/readme-pro` | 2026-10-22 |
| [#2](https://github.com/NickPro5677/Calculadora-digital/pull/2) | Diseño móvil | `diseno/movil` | 2026-10-22 |
| [#1](https://github.com/NickPro5677/Calculadora-digital/pull/1) | Corrige errores principales de la calculadora | `fix/errores-principales` | 2026-10-22 |

## Resumen por etapa

### 2026-12 — Instrumento de ingeniería + modos avanzados

1. **Rust/WASM (#12):** el núcleo numérico (`operar`, `redondear`, `%`, `±`) pasa a `crates/calc-core` compilado a WASM; la UI permanece en JS.
2. **UI ingeniería (#13):** tipografía IBM Plex, marca CALC, readout tipo instrumento, rejilla técnica, tema claro/oscuro sin emojis.
3. **Científica + ecuaciones (#14):** modos Básica / Científica / Ecuación; funciones trigonométricas y logarítmicas; solver lineal de una variable.

### 2026-10 / 2026-11 — Base web y calidad

- Correcciones de lógica (decimales, encadenadas, borrar).
- Diseño responsive y tokens de estilo.
- Separación `calc.js` + pruebas + GitHub Actions.
- Teclado accesible y tema claro por defecto.
- README y capturas.

## Commits fundacionales (antes de PRs numerados)

| Commit | Descripción |
|---|---|
| `8626c88` | Licencia MIT |
| `6613959` | Limpieza, README y `.gitignore` |
| `8065a68` | Calculadora v0.3 |
| `8cfe706` / `06d9483` | Refactors del script y errores |

## Preferencias guardadas en el navegador

| Clave `localStorage` | Contenido |
|---|---|
| `calculatorTheme` | `light` \| `dark` |
| `calculatorMode` | `basic` \| `sci` \| `eq` |
| `calculatorAngle` | `deg` \| `rad` |
| `operationHistory` | Últimas 50 operaciones (JSON) |
