# Guía de modos

La calculadora tiene tres modos. El selector está debajo de la cabecera **ING-CALC**. La preferencia se guarda en `localStorage` (`calculatorMode`).

## Aritmética

Operaciones aritméticas inmediatas, como una calculadora de bolsillo. En el selector aparece como **ARIT**.

- Operadores: `+`, `−`, `×`, `/`
- Encadenadas: `2 + 3 +` calcula `5` y deja el `+` pendiente
- `%` divide entre 100; `+/−` cambia el signo
- `C` limpia todo; `⌫` borra el último dígito

Ejemplo: `8 / 2 =` → `4`

## Científica

En el selector aparece como **CIEN**.

Entrada por **expresión**. Las teclas arman un texto que se evalúa al pulsar `=`.

| Teclas | Uso |
|---|---|
| `sin` `cos` `tan` | Trigonométricas directas (según DEG/RAD) |
| `INV` | Alterna a `sin⁻¹` `cos⁻¹` `tan⁻¹` (`asin` `acos` `atan`) |
| `sec` `csc` `cot` | Recíprocas (`1/cos`, `1/sin`, `cos/sin`) |
| `log` `ln` | Logaritmo base 10 y natural |
| `√` `x²` `1/x` `xʸ` | Raíz, cuadrado, inverso, potencia (`^`) |
| `π` `e` | Constantes |
| `( )` | Paréntesis |
| DEG / RAD | Botón junto a la etiqueta `EXPR` |

También se aceptan alias al escribir: `sen`, `arcsin`/`arccos`/`arctan`, `asen`/`arcsen`, `cosec`, `ctg`.

Ejemplos:

- `sin(90)` en DEG → `1`
- `asin(1)` en DEG → `90`
- `sec(0)` → `1`
- `cot(45)` en DEG → `1`
- `(2+3)*4` → `20`
- `2^3` → `8`

El núcleo Rust rechaza dominios inválidos (`sqrt(-1)`, `asin(2)`, `sec(90)`, `1/0`, etc.) y muestra **Error**.

## Álgebra

En el selector aparece como **ALG**. Resuelve **ecuaciones lineales de una variable** (`x`) y muestra el **procedimiento paso a paso**.

1. Arma la ecuación con dígitos, `x`, operadores y un `=` interno.
2. Pulsa **Resolver** (o `Enter` en teclado).
3. En pantalla aparece `x = …` y debajo el panel **Procedimiento** con cada paso (reescribir, aislar `x`, dividir, resultado).
4. Puedes cerrar el panel con **Cerrar**; al editar de nuevo o cambiar de modo se oculta.

Formas admitidas (ejemplos):

| Entrada | Resultado |
|---|---|
| `2x+3=11` | `x = 4` |
| `3x=9` | `x = 3` |
| `x-4=0` | `x = 4` |
| `-x/2+1=5` | `x = -8` |

Errores posibles (también con pasos parciales cuando aplica):

- **Ecuación inválida** — no se pudo parsear
- **Sin solución** — p. ej. `2=3`
- **Infinitas soluciones** — p. ej. `2=2`

No cubre sistemas 2×2 ni ecuaciones no lineales (`x*x=1`).

## Teclado físico

| Tecla | Aritmética | Científica | Álgebra |
|---|---|---|---|
| `0`–`9` `.` `,` | dígitos | dígitos | dígitos |
| `+ - * /` | operadores | tokens | tokens |
| `x` | multiplica | multiplica | variable `x` |
| `Enter` | `=` | evaluar | **Resolver** |
| `=` | `=` | evaluar | inserta `=` |
| `Backspace` | borrar | borrar | borrar |
| `Esc` / `Supr` | limpiar | limpiar | limpiar |
| `( ) ^` | — | sí | `( )` sí |

## Preferencias

| Clave | Valores |
|---|---|
| `calculatorTheme` | `light`, `dark` |
| `calculatorMode` | `basic`, `sci`, `eq` |
| `calculatorAngle` | `deg`, `rad` |
| `operationHistory` | JSON, últimas 50 operaciones |
