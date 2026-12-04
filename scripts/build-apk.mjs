#!/usr/bin/env node
/**
 * Compila el APK debug con Gradle y lo copia a docs/app/.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const androidDir = join(root, 'android');
const outApk = join(
  androidDir,
  'app/build/outputs/apk/debug/app-debug.apk'
);
const destDir = join(root, 'docs', 'app');
const destApk = join(destDir, 'calculadora-digital.apk');

if (!existsSync(androidDir)) {
  console.error('Falta android/. Ejecuta antes: npx cap add android && npm run cap:sync');
  process.exit(1);
}

const env = {
  ...process.env,
  ANDROID_HOME: process.env.ANDROID_HOME || '/home/ubuntu/android-sdk',
  ANDROID_SDK_ROOT: process.env.ANDROID_SDK_ROOT || process.env.ANDROID_HOME || '/home/ubuntu/android-sdk',
};

console.log('→ ./gradlew assembleDebug');
execFileSync('./gradlew', ['assembleDebug', '--no-daemon'], {
  cwd: androidDir,
  stdio: 'inherit',
  env,
});

if (!existsSync(outApk)) {
  console.error('No se generó el APK en', outApk);
  process.exit(1);
}

mkdirSync(destDir, { recursive: true });
cpSync(outApk, destApk);
console.log('✓ APK → docs/app/calculadora-digital.apk');
