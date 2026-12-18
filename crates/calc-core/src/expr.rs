//! Evaluador de expresiones científicas (tokenizer + shunting-yard).

use crate::redondear;
use crate::sci::{
    self, acos, asin, atan, cos, cot, csc, inv, ln, log10, pow, sec, sin, sqrt, square, tan, E, PI,
};

#[derive(Debug, Clone, PartialEq)]
enum Tok {
    Num(f64),
    Op(char), // + - * / ^
    LParen,
    RParen,
    Func(&'static str),
    UnaryMinus,
}

fn is_ident_start(c: char) -> bool {
    c.is_ascii_alphabetic()
}

fn tokenize(input: &str) -> Option<Vec<Tok>> {
    let s = input.trim().replace('×', "*").replace('÷', "/").replace('−', "-");
    let chars: Vec<char> = s.chars().collect();
    let mut i = 0;
    let mut out = Vec::new();
    let mut prev_valueish = false;

    while i < chars.len() {
        let c = chars[i];
        if c.is_whitespace() {
            i += 1;
            continue;
        }

        if c.is_ascii_digit() || (c == '.' && i + 1 < chars.len() && chars[i + 1].is_ascii_digit()) {
            let start = i;
            i += 1;
            while i < chars.len() && (chars[i].is_ascii_digit() || chars[i] == '.') {
                i += 1;
            }
            let n: f64 = s[start..i].parse().ok()?;
            out.push(Tok::Num(n));
            prev_valueish = true;
            continue;
        }

        if is_ident_start(c) {
            let start = i;
            i += 1;
            while i < chars.len() && chars[i].is_ascii_alphanumeric() {
                i += 1;
            }
            let name = s[start..i].to_ascii_lowercase();
            match name.as_str() {
                "pi" => {
                    out.push(Tok::Num(PI));
                    prev_valueish = true;
                }
                "e" => {
                    out.push(Tok::Num(E));
                    prev_valueish = true;
                }
                "sin" | "sen" => {
                    out.push(Tok::Func("sin"));
                    prev_valueish = false;
                }
                "cos" => {
                    out.push(Tok::Func("cos"));
                    prev_valueish = false;
                }
                "tan" => {
                    out.push(Tok::Func("tan"));
                    prev_valueish = false;
                }
                "asin" | "arcsin" | "asen" | "arcsen" => {
                    out.push(Tok::Func("asin"));
                    prev_valueish = false;
                }
                "acos" | "arccos" => {
                    out.push(Tok::Func("acos"));
                    prev_valueish = false;
                }
                "atan" | "arctan" => {
                    out.push(Tok::Func("atan"));
                    prev_valueish = false;
                }
                "sec" => {
                    out.push(Tok::Func("sec"));
                    prev_valueish = false;
                }
                "csc" | "cosec" => {
                    out.push(Tok::Func("csc"));
                    prev_valueish = false;
                }
                "cot" | "ctg" => {
                    out.push(Tok::Func("cot"));
                    prev_valueish = false;
                }
                "log" => {
                    out.push(Tok::Func("log"));
                    prev_valueish = false;
                }
                "ln" => {
                    out.push(Tok::Func("ln"));
                    prev_valueish = false;
                }
                "sqrt" => {
                    out.push(Tok::Func("sqrt"));
                    prev_valueish = false;
                }
                _ => return None,
            }
            continue;
        }

        match c {
            '(' => {
                // Implicit multiplication: 2(3+1) or pi(2)
                if prev_valueish {
                    out.push(Tok::Op('*'));
                }
                out.push(Tok::LParen);
                prev_valueish = false;
                i += 1;
            }
            ')' => {
                out.push(Tok::RParen);
                prev_valueish = true;
                i += 1;
            }
            '+' | '*' | '/' | '^' => {
                out.push(Tok::Op(c));
                prev_valueish = false;
                i += 1;
            }
            '-' => {
                if prev_valueish {
                    out.push(Tok::Op('-'));
                } else {
                    out.push(Tok::UnaryMinus);
                }
                prev_valueish = false;
                i += 1;
            }
            _ => return None,
        }
    }
    Some(out)
}

fn precedence(op: &Tok) -> i32 {
    match op {
        Tok::UnaryMinus => 4,
        Tok::Op('^') => 3,
        Tok::Op('*') | Tok::Op('/') => 2,
        Tok::Op('+') | Tok::Op('-') => 1,
        Tok::Func(_) => 5,
        _ => 0,
    }
}

fn right_assoc(op: &Tok) -> bool {
    matches!(op, Tok::Op('^') | Tok::UnaryMinus)
}

fn to_rpn(tokens: &[Tok]) -> Option<Vec<Tok>> {
    let mut output = Vec::new();
    let mut stack: Vec<Tok> = Vec::new();

    for tok in tokens {
        match tok {
            Tok::Num(_) => output.push(tok.clone()),
            Tok::Func(_) => stack.push(tok.clone()),
            Tok::LParen => stack.push(Tok::LParen),
            Tok::RParen => {
                while let Some(top) = stack.last() {
                    if matches!(top, Tok::LParen) {
                        break;
                    }
                    output.push(stack.pop().unwrap());
                }
                if !matches!(stack.pop(), Some(Tok::LParen)) {
                    return None;
                }
                if matches!(stack.last(), Some(Tok::Func(_))) {
                    output.push(stack.pop().unwrap());
                }
            }
            Tok::Op(_) | Tok::UnaryMinus => {
                while let Some(top) = stack.last() {
                    let pop = match top {
                        Tok::LParen => false,
                        Tok::Func(_) => true,
                        Tok::Op(_) | Tok::UnaryMinus => {
                            let p_top = precedence(top);
                            let p_cur = precedence(tok);
                            p_top > p_cur || (p_top == p_cur && !right_assoc(tok))
                        }
                        _ => false,
                    };
                    if pop {
                        output.push(stack.pop().unwrap());
                    } else {
                        break;
                    }
                }
                stack.push(tok.clone());
            }
        }
    }

    while let Some(top) = stack.pop() {
        if matches!(top, Tok::LParen | Tok::RParen) {
            return None;
        }
        output.push(top);
    }
    Some(output)
}

fn eval_rpn(rpn: &[Tok]) -> Option<f64> {
    let mut st: Vec<f64> = Vec::new();
    for tok in rpn {
        match tok {
            Tok::Num(n) => st.push(*n),
            Tok::UnaryMinus => {
                let a = st.pop()?;
                st.push(-a);
            }
            Tok::Op(op) => {
                let b = st.pop()?;
                let a = st.pop()?;
                let r = match op {
                    '+' => Some(a + b),
                    '-' => Some(a - b),
                    '*' => Some(a * b),
                    '/' => {
                        if b == 0.0 {
                            None
                        } else {
                            Some(a / b)
                        }
                    }
                    '^' => pow(a, b),
                    _ => None,
                }?;
                st.push(r);
            }
            Tok::Func(name) => {
                let a = st.pop()?;
                let r = match *name {
                    "sin" => sin(a)?,
                    "cos" => cos(a)?,
                    "tan" => tan(a)?,
                    "asin" => asin(a)?,
                    "acos" => acos(a)?,
                    "atan" => atan(a)?,
                    "sec" => sec(a)?,
                    "csc" => csc(a)?,
                    "cot" => cot(a)?,
                    "log" => log10(a)?,
                    "ln" => ln(a)?,
                    "sqrt" => sqrt(a)?,
                    "sq" => square(a),
                    "inv" => inv(a)?,
                    _ => return None,
                };
                st.push(r);
            }
            _ => return None,
        }
    }
    if st.len() == 1 {
        Some(redondear(st[0]))
    } else {
        None
    }
}

/// Evalúa una expresión científica. Devuelve `None` ante error.
pub fn eval_expr(input: &str) -> Option<f64> {
    let tokens = tokenize(input)?;
    if tokens.is_empty() {
        return None;
    }
    let rpn = to_rpn(&tokens)?;
    eval_rpn(&rpn)
}

/// Aplica una función unaria por nombre al valor actual (atajos del teclado).
pub fn apply_unary(name: &str, x: f64) -> Option<f64> {
    match name {
        "sin" | "sen" => sin(x),
        "cos" => cos(x),
        "tan" => tan(x),
        "asin" | "arcsin" | "asen" | "arcsen" => asin(x),
        "acos" | "arccos" => acos(x),
        "atan" | "arctan" => atan(x),
        "sec" => sec(x),
        "csc" | "cosec" => csc(x),
        "cot" | "ctg" => cot(x),
        "log" => log10(x),
        "ln" => ln(x),
        "sqrt" => sqrt(x),
        "sq" | "square" => Some(square(x)),
        "inv" => inv(x),
        _ => None,
    }
}

#[allow(dead_code)]
pub fn angle_is_deg() -> bool {
    sci::is_angle_deg()
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::sci::set_angle_deg;

    #[test]
    fn basicas_y_paren() {
        assert_eq!(eval_expr("2+3*4"), Some(14.0));
        assert_eq!(eval_expr("(2+3)*4"), Some(20.0));
        assert_eq!(eval_expr("0.1+0.2"), Some(0.3));
    }

    #[test]
    fn potencia_y_unario() {
        assert_eq!(eval_expr("2^3"), Some(8.0));
        assert_eq!(eval_expr("-5+2"), Some(-3.0));
        assert_eq!(eval_expr("2^-1"), Some(0.5));
    }

    #[test]
    fn funciones() {
        set_angle_deg(true);
        assert_eq!(eval_expr("sin(90)"), Some(1.0));
        assert_eq!(eval_expr("sen(90)"), Some(1.0));
        assert_eq!(eval_expr("sqrt(16)"), Some(4.0));
        assert_eq!(eval_expr("log(100)"), Some(2.0));
    }

    #[test]
    fn trigonometria_completa() {
        set_angle_deg(true);
        assert_eq!(eval_expr("asin(1)"), Some(90.0));
        assert_eq!(eval_expr("arccos(1)"), Some(0.0));
        assert_eq!(eval_expr("atan(1)"), Some(45.0));
        assert_eq!(eval_expr("sec(0)"), Some(1.0));
        assert_eq!(eval_expr("csc(90)"), Some(1.0));
        assert_eq!(eval_expr("cot(45)"), Some(1.0));
        assert_eq!(eval_expr("asin(sin(30))"), Some(30.0));
        assert_eq!(eval_expr("asin(2)"), None);
        assert_eq!(eval_expr("sec(90)"), None);
    }

    #[test]
    fn constantes() {
        let r = eval_expr("pi").unwrap();
        assert!((r - PI).abs() < 1e-8);
    }

    #[test]
    fn errores() {
        assert_eq!(eval_expr("1/0"), None);
        assert_eq!(eval_expr("sqrt(-1)"), None);
        assert_eq!(eval_expr("(2+3"), None);
    }
}
