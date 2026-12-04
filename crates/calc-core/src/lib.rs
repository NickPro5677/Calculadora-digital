//! Núcleo numérico de la calculadora.
//!
//! Aquí vive la lógica crítica (operar / redondear). La UI sigue en JavaScript.
//! Se exporta como biblioteca nativa (pruebas con `cargo test`) y como WASM
//! (`cdylib` + `extern "C"`) para el navegador y Node.

/// Códigos de operador estables para el ABI WASM (sin strings).
pub const OP_ADD: u32 = 0;
pub const OP_SUB: u32 = 1;
pub const OP_MUL: u32 = 2;
pub const OP_DIV: u32 = 3;

/// Realiza una operación binaria. Devuelve `None` si el operador es inválido
/// o si se divide entre cero.
#[inline(always)]
pub fn operar(a: f64, op: u32, b: f64) -> Option<f64> {
    match op {
        OP_ADD => Some(a + b),
        OP_SUB => Some(a - b),
        OP_MUL => Some(a * b),
        OP_DIV => {
            if b == 0.0 {
                None
            } else {
                Some(a / b)
            }
        }
        _ => None,
    }
}

/// Redondea a 8 decimales para evitar residuos binarios típicos
/// (`0.1 + 0.2` → `0.3`).
#[inline(always)]
pub fn redondear(n: f64) -> f64 {
    (n * 100_000_000.0).round() / 100_000_000.0
}

/// Interpreta un carácter de operador (`+`, `-`, `*`, `/`).
#[inline]
pub fn op_desde_char(c: u8) -> Option<u32> {
    match c {
        b'+' => Some(OP_ADD),
        b'-' => Some(OP_SUB),
        b'*' => Some(OP_MUL),
        b'/' => Some(OP_DIV),
        _ => None,
    }
}

/// Variante pensada para el puente JS: acepta el operador como `u8` ASCII
/// y aplica redondeo al resultado válido.
#[inline]
pub fn calcular(a: f64, op_char: u8, b: f64) -> Option<f64> {
    let op = op_desde_char(op_char)?;
    Some(redondear(operar(a, op, b)?))
}

/// Porcentaje: divide entre 100 (misma semántica que el botón `%` de la UI).
#[inline(always)]
pub fn porcentaje(n: f64) -> f64 {
    redondear(n / 100.0)
}

/// Cambia el signo del número.
#[inline(always)]
pub fn cambiar_signo(n: f64) -> f64 {
    -n
}

// ---------------------------------------------------------------------------
// ABI WASM / C: sin wasm-bindgen, para builds ligeros y fáciles de actualizar.
// Los errores (división por 0, op inválida) se señalan con NaN.
// ---------------------------------------------------------------------------

#[cfg(target_arch = "wasm32")]
mod wasm_abi {
    use super::*;

    #[no_mangle]
    pub extern "C" fn calc_operar(a: f64, op: u32, b: f64) -> f64 {
        operar(a, op, b).unwrap_or(f64::NAN)
    }

    #[no_mangle]
    pub extern "C" fn calc_redondear(n: f64) -> f64 {
        redondear(n)
    }

    #[no_mangle]
    pub extern "C" fn calc_calcular(a: f64, op_char: u32, b: f64) -> f64 {
        calcular(a, op_char as u8, b).unwrap_or(f64::NAN)
    }

    #[no_mangle]
    pub extern "C" fn calc_porcentaje(n: f64) -> f64 {
        porcentaje(n)
    }

    #[no_mangle]
    pub extern "C" fn calc_cambiar_signo(n: f64) -> f64 {
        cambiar_signo(n)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn operaciones_basicas() {
        assert_eq!(operar(2.0, OP_ADD, 3.0), Some(5.0));
        assert_eq!(operar(9.0, OP_SUB, 4.0), Some(5.0));
        assert_eq!(operar(6.0, OP_MUL, 7.0), Some(42.0));
        assert_eq!(operar(8.0, OP_DIV, 2.0), Some(4.0));
    }

    #[test]
    fn division_por_cero() {
        assert_eq!(operar(8.0, OP_DIV, 0.0), None);
    }

    #[test]
    fn flotantes_redondeados() {
        assert_eq!(redondear(operar(0.1, OP_ADD, 0.2).unwrap()), 0.3);
    }

    #[test]
    fn negativos() {
        assert_eq!(operar(-5.0, OP_ADD, 3.0), Some(-2.0));
        assert_eq!(operar(-2.0, OP_MUL, -3.0), Some(6.0));
        assert_eq!(redondear(-0.1 - 0.2), -0.3);
    }

    #[test]
    fn cero_entre_numero() {
        assert_eq!(operar(0.0, OP_DIV, 5.0), Some(0.0));
    }

    #[test]
    fn operador_desconocido() {
        assert_eq!(operar(2.0, 99, 3.0), None);
        assert_eq!(op_desde_char(b'%'), None);
    }

    #[test]
    fn decimales_largos() {
        assert_eq!(redondear(operar(1.0, OP_DIV, 3.0).unwrap()), 0.33333333);
        assert_eq!(redondear(operar(2.0, OP_DIV, 3.0).unwrap()), 0.66666667);
    }

    #[test]
    fn calcular_con_char() {
        assert_eq!(calcular(10.0, b'/', 4.0), Some(2.5));
        assert_eq!(calcular(1.0, b'/', 0.0), None);
    }

    #[test]
    fn porcentaje_y_signo() {
        assert_eq!(porcentaje(50.0), 0.5);
        assert_eq!(cambiar_signo(7.0), -7.0);
    }
}
