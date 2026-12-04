# Aplicación Android (APK)

Instala la calculadora en el teléfono **sin conexión** después de instalar el APK.

## Descarga

- Archivo: [calculadora-digital.apk](./calculadora-digital.apk) (~3.8 MB)
- URL directa (GitHub Pages):  
  https://nickpro5677.github.io/Calculadora-digital/app/calculadora-digital.apk

## Cómo instalar

1. Abre el enlace en el teléfono (Chrome u otro navegador).
2. Descarga el APK.
3. Si Android avisa de “origen desconocido”, permite la instalación desde el navegador.
4. Abre la app **Calculadora Digital**. Funciona offline (WASM y UI van dentro del APK).

> Es un APK *debug* firmado para distribución informal. Para Play Store haría falta firma de release y una cuenta de desarrollador.

## Web (también sin conexión vía PWA)

- Demo: https://nickpro5677.github.io/Calculadora-digital/
- En el navegador puedes **Instalar app** / “Añadir a la pantalla de inicio” (PWA) para usarla offline.

## Regenerar el APK (desarrollo)

```bash
export ANDROID_HOME=/ruta/al/android-sdk
npm install
npm run build:apk
```

El APK se copia de nuevo a `docs/app/calculadora-digital.apk`.
