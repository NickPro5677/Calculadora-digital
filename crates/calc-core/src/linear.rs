//! Resolución de ecuaciones lineales de una variable: `a·x + b = c`.

use crate::redondear;

#[derive(Debug, Clone, Copy, PartialEq)]
pub struct LinearForm {
    /// Coeficiente de x.
    pub a: f64,
    /// Término independiente.
    pub b: f64,
}

impl LinearForm {
    pub fn const_(v: f64) -> Self {
        Self { a: 0.0, b: v }
    }

    pub fn x_term(coeff: f64) -> Self {
        Self { a: coeff, b: 0.0 }
    }

    pub fn add(self, other: Self) -> Self {
        Self {
            a: self.a + other.a,
            b: self.b + other.b,
        }
    }

    pub fn sub(self, other: Self) -> Self {
        Self {
            a: self.a - other.a,
            b: self.b - other.b,
        }
    }

    pub fn mul_scalar(self, k: f64) -> Self {
        Self {
            a: self.a * k,
            b: self.b * k,
        }
    }

    pub fn div_scalar(self, k: f64) -> Option<Self> {
        if k == 0.0 {
            None
        } else {
            Some(Self {
                a: self.a / k,
                b: self.b / k,
            })
        }
    }
}

#[derive(Debug, Clone, PartialEq)]
pub enum SolveError {
    Parse,
    NoSolution,
    Infinite,
}

/// Resuelve `a·x + b = c` → `x = (c - b) / a`.
pub fn solve_linear(a: f64, b: f64, c: f64) -> Result<f64, SolveError> {
    if a.abs() < 1e-12 {
        if (c - b).abs() < 1e-12 {
            Err(SolveError::Infinite)
        } else {
            Err(SolveError::NoSolution)
        }
    } else {
        Ok(redondear((c - b) / a))
    }
}

fn skip_ws(s: &[u8], i: &mut usize) {
    while *i < s.len() && s[*i].is_ascii_whitespace() {
        *i += 1;
    }
}

fn parse_number(s: &[u8], i: &mut usize) -> Option<f64> {
    skip_ws(s, i);
    let mut seen_digit = false;
    let mut seen_dot = false;
    let num_start = *i;
    while *i < s.len() {
        let c = s[*i];
        if c.is_ascii_digit() {
            seen_digit = true;
            *i += 1;
        } else if c == b'.' && !seen_dot {
            seen_dot = true;
            *i += 1;
        } else {
            break;
        }
    }
    if !seen_digit {
        return None;
    }
    std::str::from_utf8(&s[num_start..*i])
        .ok()?
        .parse()
        .ok()
}

fn parse_factor(s: &[u8], i: &mut usize) -> Option<LinearForm> {
    skip_ws(s, i);
    if *i < s.len() && s[*i] == b'(' {
        *i += 1;
        let inner = parse_expr(s, i)?;
        skip_ws(s, i);
        if *i >= s.len() || s[*i] != b')' {
            return None;
        }
        *i += 1;
        return Some(inner);
    }

    if *i < s.len() && (s[*i] == b'x' || s[*i] == b'X') {
        *i += 1;
        return Some(LinearForm::x_term(1.0));
    }

    let n = parse_number(s, i)?;
    skip_ws(s, i);
    if *i < s.len() && (s[*i] == b'x' || s[*i] == b'X') {
        *i += 1;
        return Some(LinearForm::x_term(n));
    }
    Some(LinearForm::const_(n))
}

fn mul_linear(l: LinearForm, r: LinearForm) -> Option<LinearForm> {
    if l.a != 0.0 && r.a != 0.0 {
        return None;
    }
    if l.a == 0.0 {
        Some(r.mul_scalar(l.b))
    } else {
        Some(l.mul_scalar(r.b))
    }
}

fn div_linear(l: LinearForm, r: LinearForm) -> Option<LinearForm> {
    if r.a != 0.0 {
        return None;
    }
    l.div_scalar(r.b)
}

fn parse_term(s: &[u8], i: &mut usize) -> Option<LinearForm> {
    skip_ws(s, i);
    let mut sign = 1.0;
    while *i < s.len() && (s[*i] == b'+' || s[*i] == b'-') {
        if s[*i] == b'-' {
            sign = -sign;
        }
        *i += 1;
        skip_ws(s, i);
    }

    let mut acc = parse_factor(s, i)?.mul_scalar(sign);
    loop {
        skip_ws(s, i);
        if *i >= s.len() {
            break;
        }
        let op = s[*i];
        if op == b'*' || op == b'/' {
            *i += 1;
            let rhs = parse_factor(s, i)?;
            acc = if op == b'/' {
                div_linear(acc, rhs)?
            } else {
                mul_linear(acc, rhs)?
            };
        } else if op == b'(' || op == b'x' || op == b'X' {
            let rhs = parse_factor(s, i)?;
            acc = mul_linear(acc, rhs)?;
        } else {
            break;
        }
    }
    Some(acc)
}

fn parse_term_after_op(s: &[u8], i: &mut usize) -> Option<LinearForm> {
    skip_ws(s, i);
    let mut acc = parse_factor(s, i)?;
    loop {
        skip_ws(s, i);
        if *i >= s.len() {
            break;
        }
        let op = s[*i];
        if op == b'*' || op == b'/' {
            *i += 1;
            let rhs = parse_factor(s, i)?;
            acc = if op == b'/' {
                div_linear(acc, rhs)?
            } else {
                mul_linear(acc, rhs)?
            };
        } else if op == b'(' || op == b'x' || op == b'X' {
            let rhs = parse_factor(s, i)?;
            acc = mul_linear(acc, rhs)?;
        } else {
            break;
        }
    }
    Some(acc)
}

fn parse_expr(s: &[u8], i: &mut usize) -> Option<LinearForm> {
    let mut acc = parse_term(s, i)?;
    loop {
        skip_ws(s, i);
        if *i >= s.len() {
            break;
        }
        match s[*i] {
            b'+' => {
                *i += 1;
                let rhs = parse_term_after_op(s, i)?;
                acc = acc.add(rhs);
            }
            b'-' => {
                *i += 1;
                let rhs = parse_term_after_op(s, i)?;
                acc = acc.sub(rhs);
            }
            _ => break,
        }
    }
    Some(acc)
}

fn normalize_eq(input: &str) -> String {
    input
        .trim()
        .replace('×', "*")
        .replace('÷', "/")
        .replace('−', "-")
        .chars()
        .filter(|c| !c.is_whitespace())
        .collect()
}

/// Parsea y resuelve una ecuación lineal de una variable.
pub fn solve_equation(input: &str) -> Result<f64, SolveError> {
    let s = normalize_eq(input);
    let parts: Vec<&str> = s.split('=').collect();
    if parts.len() != 2 || parts[0].is_empty() || parts[1].is_empty() {
        return Err(SolveError::Parse);
    }

    let left = parse_side(parts[0])?;
    let right = parse_side(parts[1])?;
    let a = left.a - right.a;
    let b = left.b - right.b;
    solve_linear(a, b, 0.0)
}

fn parse_side(side: &str) -> Result<LinearForm, SolveError> {
    let bytes = side.as_bytes();
    let mut i = 0;
    let form = parse_expr(bytes, &mut i).ok_or(SolveError::Parse)?;
    skip_ws(bytes, &mut i);
    if i != bytes.len() {
        return Err(SolveError::Parse);
    }
    Ok(form)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ejemplos_basicos() {
        assert_eq!(solve_equation("2x+3=11").unwrap(), 4.0);
        assert_eq!(solve_equation("3x=9").unwrap(), 3.0);
        assert_eq!(solve_equation("x-4=0").unwrap(), 4.0);
        assert_eq!(solve_equation("-x/2+1=5").unwrap(), -8.0);
    }

    #[test]
    fn solve_coeficientes() {
        assert_eq!(solve_linear(2.0, 3.0, 11.0).unwrap(), 4.0);
    }

    #[test]
    fn sin_solucion_e_infinitas() {
        assert_eq!(solve_equation("2=3"), Err(SolveError::NoSolution));
        assert_eq!(solve_equation("2=2"), Err(SolveError::Infinite));
        assert_eq!(solve_equation("0x+1=1"), Err(SolveError::Infinite));
    }

    #[test]
    fn parse_invalido() {
        assert_eq!(solve_equation("2x+"), Err(SolveError::Parse));
        assert_eq!(solve_equation("x*x=1"), Err(SolveError::Parse));
    }
}
