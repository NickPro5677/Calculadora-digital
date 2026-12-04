//! Funciones científicas y modo de ángulo (DEG/RAD).

use crate::redondear;
use std::sync::atomic::{AtomicBool, Ordering};

/// `true` = grados (por defecto), `false` = radianes.
static ANGLE_DEG: AtomicBool = AtomicBool::new(true);

#[inline]
pub fn set_angle_deg(deg: bool) {
    ANGLE_DEG.store(deg, Ordering::Relaxed);
}

#[inline]
pub fn is_angle_deg() -> bool {
    ANGLE_DEG.load(Ordering::Relaxed)
}

#[inline]
fn to_radians(x: f64) -> f64 {
    if is_angle_deg() {
        x.to_radians()
    } else {
        x
    }
}

pub const PI: f64 = std::f64::consts::PI;
pub const E: f64 = std::f64::consts::E;

#[inline]
pub fn sin(x: f64) -> Option<f64> {
    Some(redondear(to_radians(x).sin()))
}

#[inline]
pub fn cos(x: f64) -> Option<f64> {
    Some(redondear(to_radians(x).cos()))
}

#[inline]
pub fn tan(x: f64) -> Option<f64> {
    let r = to_radians(x);
    let c = r.cos();
    if c.abs() < 1e-15 {
        None
    } else {
        Some(redondear(r.tan()))
    }
}

#[inline]
pub fn log10(x: f64) -> Option<f64> {
    if x <= 0.0 {
        None
    } else {
        Some(redondear(x.log10()))
    }
}

#[inline]
pub fn ln(x: f64) -> Option<f64> {
    if x <= 0.0 {
        None
    } else {
        Some(redondear(x.ln()))
    }
}

#[inline]
pub fn sqrt(x: f64) -> Option<f64> {
    if x < 0.0 {
        None
    } else {
        Some(redondear(x.sqrt()))
    }
}

#[inline]
pub fn square(x: f64) -> f64 {
    redondear(x * x)
}

#[inline]
pub fn inv(x: f64) -> Option<f64> {
    if x == 0.0 {
        None
    } else {
        Some(redondear(1.0 / x))
    }
}

#[inline]
pub fn pow(base: f64, exp: f64) -> Option<f64> {
    let r = base.powf(exp);
    if r.is_finite() {
        Some(redondear(r))
    } else {
        None
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn trig_en_grados() {
        set_angle_deg(true);
        assert_eq!(sin(90.0), Some(1.0));
        assert_eq!(cos(0.0), Some(1.0));
        assert!((sin(30.0).unwrap() - 0.5).abs() < 1e-8);
    }

    #[test]
    fn trig_en_radianes() {
        set_angle_deg(false);
        assert_eq!(sin(PI / 2.0), Some(1.0));
        set_angle_deg(true);
    }

    #[test]
    fn dominios_invalidos() {
        assert_eq!(sqrt(-1.0), None);
        assert_eq!(log10(0.0), None);
        assert_eq!(ln(-2.0), None);
        assert_eq!(inv(0.0), None);
    }

    #[test]
    fn potencias() {
        assert_eq!(pow(2.0, 3.0), Some(8.0));
        assert_eq!(square(5.0), 25.0);
    }
}
