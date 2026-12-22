// Sube `version` (semver) y `android.versionCode` en app.json (y la versión de package.json).
// Uso: npm run bump -- patch | minor | major   (por defecto patch)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const kind = process.argv[2] ?? 'patch';
if (!['patch', 'minor', 'major'].includes(kind)) {
  console.error('Uso: npm run bump -- patch|minor|major');
  process.exit(1);
}

const appJsonPath = join(root, 'app.json');
const appJson = JSON.parse(readFileSync(appJsonPath, 'utf8'));
const [major, minor, patch] = appJson.expo.version.split('.').map(Number);
const next =
  kind === 'major' ? `${major + 1}.0.0` : kind === 'minor' ? `${major}.${minor + 1}.0` : `${major}.${minor}.${patch + 1}`;
const nextCode = (appJson.expo.android.versionCode ?? 0) + 1;

appJson.expo.version = next;
appJson.expo.android.versionCode = nextCode;
writeFileSync(appJsonPath, JSON.stringify(appJson, null, 2) + '\n');

const pkgPath = join(root, 'package.json');
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
pkg.version = next;
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

console.log(`Versión: ${next} (versionCode ${nextCode})`);
