//! Núcleo numérico de la calculadora.
//!
//! Lógica crítica (básica, científica, expresiones y ecuaciones lineales).
//! Exporta `rlib` para tests y `cdylib` WASM sin wasm-bindgen.

pub mod expr;
pub mod linear;
pub mod sci;

pub use expr::{apply_unary, eval_expr};
pub use linear::{solve_equation, solve_equation_steps_full, solve_linear, SolveError};
pub use sci::{
    acos, asin, atan, cos, cot, csc, inv, is_angle_deg, ln, log10, pow, sec, set_angle_deg, sin,
    sqrt, square, tan, E, PI,
};

/// Códigos de operador estables para el ABI WASM (sin strings).
pub const OP_ADD: u32 = 0;
pub const OP_SUB: u32 = 1;
pub const OP_MUL: u32 = 2;
pub const OP_DIV: u32 = 3;

/// Capacidad del buffer de entrada para expresiones / ecuaciones.
pub const INPUT_CAP: usize = 512;
/// Capacidad del buffer de pasos (UTF-8, líneas separadas por `\n`).
pub const STEPS_CAP: usize = 2048;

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
// Buffer de entrada compartido (expresiones / ecuaciones vía WASM).
// ---------------------------------------------------------------------------

#[allow(dead_code)]
static mut INPUT_BUF: [u8; INPUT_CAP] = [0; INPUT_CAP];
#[allow(dead_code)]
static mut INPUT_LEN: usize = 0;

#[allow(dead_code)]
fn read_input() -> Option<&'static str> {
    unsafe {
        let len = INPUT_LEN.min(INPUT_CAP);
        std::str::from_utf8(&INPUT_BUF[..len]).ok()
    }
}

#[allow(dead_code)]
fn set_input_from_slice(bytes: &[u8]) -> bool {
    if bytes.len() > INPUT_CAP {
        return false;
    }
    unsafe {
        INPUT_BUF[..bytes.len()].copy_from_slice(bytes);
        INPUT_LEN = bytes.len();
    }
    true
}

/// Códigos de error de ecuación para el ABI (`calc_last_error`).
pub const ERR_NONE: u32 = 0;
pub const ERR_PARSE: u32 = 1;
pub const ERR_NO_SOLUTION: u32 = 2;
pub const ERR_INFINITE: u32 = 3;
pub const ERR_MATH: u32 = 4;

#[allow(dead_code)]
static mut LAST_ERROR: u32 = ERR_NONE;

#[allow(dead_code)]
static mut STEPS_BUF: [u8; STEPS_CAP] = [0; STEPS_CAP];
#[allow(dead_code)]
static mut STEPS_LEN: usize = 0;

#[allow(dead_code)]
fn set_last_error(code: u32) {
    unsafe {
        LAST_ERROR = code;
    }
}

#[allow(dead_code)]
fn write_steps(steps: &[String]) {
    let joined = steps.join("\n");
    let bytes = joined.as_bytes();
    let len = bytes.len().min(STEPS_CAP);
    unsafe {
        STEPS_BUF[..len].copy_from_slice(&bytes[..len]);
        STEPS_LEN = len;
    }
}

#[allow(dead_code)]
fn clear_steps() {
    unsafe {
        STEPS_LEN = 0;
    }
}

// ---------------------------------------------------------------------------
// ABI WASM / C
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

    #[no_mangle]
    pub extern "C" fn calc_sin(x: f64) -> f64 {
        sin(x).unwrap_or(f64::NAN)
    }

    #[no_mangle]
    pub extern "C" fn calc_cos(x: f64) -> f64 {
        cos(x).unwrap_or(f64::NAN)
    }

    #[no_mangle]
    pub extern "C" fn calc_tan(x: f64) -> f64 {
        tan(x).unwrap_or(f64::NAN)
    }

    #[no_mangle]
    pub extern "C" fn calc_asin(x: f64) -> f64 {
        asin(x).unwrap_or(f64::NAN)
    }

    #[no_mangle]
    pub extern "C" fn calc_acos(x: f64) -> f64 {
        acos(x).unwrap_or(f64::NAN)
    }

    #[no_mangle]
    pub extern "C" fn calc_atan(x: f64) -> f64 {
        atan(x).unwrap_or(f64::NAN)
    }

    #[no_mangle]
    pub extern "C" fn calc_sec(x: f64) -> f64 {
        sec(x).unwrap_or(f64::NAN)
    }

    #[no_mangle]
    pub extern "C" fn calc_csc(x: f64) -> f64 {
        csc(x).unwrap_or(f64::NAN)
    }

    #[no_mangle]
    pub extern "C" fn calc_cot(x: f64) -> f64 {
        cot(x).unwrap_or(f64::NAN)
    }

    #[no_mangle]
    pub extern "C" fn calc_log10(x: f64) -> f64 {
        log10(x).unwrap_or(f64::NAN)
    }

    #[no_mangle]
    pub extern "C" fn calc_ln(x: f64) -> f64 {
        ln(x).unwrap_or(f64::NAN)
    }

    #[no_mangle]
    pub extern "C" fn calc_sqrt(x: f64) -> f64 {
        sqrt(x).unwrap_or(f64::NAN)
    }

    #[no_mangle]
    pub extern "C" fn calc_square(x: f64) -> f64 {
        square(x)
    }

    #[no_mangle]
    pub extern "C" fn calc_inv(x: f64) -> f64 {
        inv(x).unwrap_or(f64::NAN)
    }

    #[no_mangle]
    pub extern "C" fn calc_pow(a: f64, b: f64) -> f64 {
        pow(a, b).unwrap_or(f64::NAN)
    }

    #[no_mangle]
    pub extern "C" fn calc_pi() -> f64 {
        PI
    }

    #[no_mangle]
    pub extern "C" fn calc_e() -> f64 {
        E
    }

    /// 1 = DEG, 0 = RAD
    #[no_mangle]
    pub extern "C" fn calc_set_angle_mode(deg: u32) {
        set_angle_deg(deg != 0);
    }

    #[no_mangle]
    pub extern "C" fn calc_get_angle_mode() -> u32 {
        if is_angle_deg() {
            1
        } else {
            0
        }
    }

    #[no_mangle]
    #[allow(static_mut_refs)]
    pub extern "C" fn calc_input_ptr() -> *mut u8 {
        unsafe { INPUT_BUF.as_mut_ptr() }
    }

    #[no_mangle]
    pub extern "C" fn calc_input_capacity() -> u32 {
        INPUT_CAP as u32
    }

    #[no_mangle]
    pub extern "C" fn calc_set_input_len(len: u32) {
        unsafe {
            INPUT_LEN = (len as usize).min(INPUT_CAP);
        }
    }

    #[no_mangle]
    pub extern "C" fn calc_eval_expr() -> f64 {
        set_last_error(ERR_NONE);
        match read_input().and_then(eval_expr) {
            Some(v) => v,
            None => {
                set_last_error(ERR_MATH);
                f64::NAN
            }
        }
    }

    /// Resuelve `a·x + b = c`.
    #[no_mangle]
    pub extern "C" fn calc_solve_linear(a: f64, b: f64, c: f64) -> f64 {
        set_last_error(ERR_NONE);
        match solve_linear(a, b, c) {
            Ok(x) => x,
            Err(SolveError::NoSolution) => {
                set_last_error(ERR_NO_SOLUTION);
                f64::NAN
            }
            Err(SolveError::Infinite) => {
                set_last_error(ERR_INFINITE);
                f64::NAN
            }
            Err(SolveError::Parse) => {
                set_last_error(ERR_PARSE);
                f64::NAN
            }
        }
    }

    #[no_mangle]
    pub extern "C" fn calc_solve_equation() -> f64 {
        set_last_error(ERR_NONE);
        clear_steps();
        let Some(s) = read_input() else {
            set_last_error(ERR_PARSE);
            return f64::NAN;
        };
        let (result, steps) = solve_equation_steps_full(s);
        write_steps(&steps);
        match result {
            Ok(x) => x,
            Err(SolveError::Parse) => {
                set_last_error(ERR_PARSE);
                f64::NAN
            }
            Err(SolveError::NoSolution) => {
                set_last_error(ERR_NO_SOLUTION);
                f64::NAN
            }
            Err(SolveError::Infinite) => {
                set_last_error(ERR_INFINITE);
                f64::NAN
            }
        }
    }

    #[no_mangle]
    #[allow(static_mut_refs)]
    pub extern "C" fn calc_steps_ptr() -> *const u8 {
        unsafe { STEPS_BUF.as_ptr() }
    }

    #[no_mangle]
    pub extern "C" fn calc_steps_len() -> u32 {
        unsafe { STEPS_LEN as u32 }
    }

    #[no_mangle]
    pub extern "C" fn calc_last_error() -> u32 {
        unsafe { LAST_ERROR }
    }
}

// Helpers usados en tests nativos (escribir al buffer sin WASM).
#[cfg(test)]
pub fn test_set_input(s: &str) {
    set_input_from_slice(s.as_bytes());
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

    #[test]
    fn buffer_y_eval() {
        test_set_input("(2+3)*4");
        assert_eq!(eval_expr(read_input().unwrap()), Some(20.0));
    }
}
