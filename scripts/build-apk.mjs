// Compila el APK en la nube con EAS (sin Android Studio) y lo guarda como
// builds/gymbestie-vX.Y.Z.apk. Nunca sobrescribe un APK anterior.
//
// Uso:
//   npm run build:apk            → compila la versión actual de app.json
//   npm run bump -- patch|minor|major   → sube version y android.versionCode (antes de un build nuevo)
//
// Requisitos (una sola vez): cuenta gratis en expo.dev, `npx eas-cli@latest login`
// y `npx eas-cli@latest init` para vincular el proyecto.
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const appJsonPath = join(root, 'app.json');
const appJson = JSON.parse(readFileSync(appJsonPath, 'utf8'));
const version = appJson.expo.version;
const versionCode = appJson.expo.android?.versionCode;
const output = join(root, 'builds', `gymbestie-v${version}.apk`);

if (existsSync(output)) {
  console.error(`\n✖ Ya existe ${output}.`);
  console.error('  Sube la versión antes de compilar:  npm run bump -- patch\n');
  process.exit(1);
}

console.log(`\n▶ Compilando GymBestie v${version} (versionCode ${versionCode}) en la nube con EAS…`);
console.log('  Esto tarda unos minutos. Al terminar se descarga el APK.\n');

const raw = execSync('npx eas-cli@latest build -p android --profile preview --non-interactive --wait --json', {
  cwd: root,
  stdio: ['inherit', 'pipe', 'inherit'],
  encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024,
});

const builds = JSON.parse(raw.slice(raw.indexOf('[')));
const url = builds[0]?.artifacts?.buildUrl ?? builds[0]?.artifacts?.applicationArchiveUrl;
if (!url) {
  console.error('✖ EAS no devolvió la URL del APK. Revisa el build en https://expo.dev');
  process.exit(1);
}

const response = await fetch(url);
if (!response.ok) {
  console.error(`✖ No se pudo descargar el APK (${response.status}). URL: ${url}`);
  process.exit(1);
}
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, Buffer.from(await response.arrayBuffer()), { flag: 'wx' });
console.log(`\n✔ APK guardado en ${output}\n`);
