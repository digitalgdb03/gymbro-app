#!/usr/bin/env bash
# Corre dentro de la imagen compartida android-builder: prepara el SDK, crea la llave de firma si falta,
# genera el proyecto Android (expo prebuild) y compila el APK firmado.
set -euo pipefail

SRC=/project      # carpeta del proyecto (Windows, montada)
WORK=/work        # copia de trabajo dentro de Docker (volumen persistente: node_modules, android, caché)

VERSION=$(node -p "require('$SRC/app.json').expo.version")
OUT="$SRC/builds/gymbestie-v${VERSION}.apk"
if [ -f "$OUT" ]; then
  echo "✖ Ya existe builds/gymbestie-v${VERSION}.apk. Sube la versión antes:  npm run bump -- patch"
  exit 1
fi

echo ">> SDK de Android (volumen compartido; solo descarga lo que falte)"
yes | sdkmanager --sdk_root="$ANDROID_HOME" --licenses > /dev/null || true
sdkmanager --sdk_root="$ANDROID_HOME" \
  "platform-tools" "platforms;android-37.0" "build-tools;37.0.0" \
  "ndk;27.1.12297006" "cmake;3.22.1" > /dev/null

if [ ! -f "$SRC/keystore/gymbestie.jks" ]; then
  echo ">> Creando llave de firma (solo la primera vez). Guárdala: sin ella no se puede actualizar la app."
  mkdir -p "$SRC/keystore"
  PASS=$(head -c 24 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 20)
  keytool -genkeypair -v -keystore "$SRC/keystore/gymbestie.jks" -alias gymbestie -keyalg RSA -keysize 2048 \
    -validity 36500 -storepass "$PASS" -keypass "$PASS" -dname "CN=GymBestie, O=Personal, C=VE" > /dev/null 2>&1
  printf 'password=%s\n' "$PASS" > "$SRC/keystore/keystore.properties"
fi
PASS=$(sed -n 's/^password=//p' "$SRC/keystore/keystore.properties")

echo ">> Copiando el proyecto"
mkdir -p "$WORK"
rsync -a --delete \
  --exclude node_modules --exclude android --exclude ios --exclude .expo --exclude .git \
  --exclude builds --exclude keystore --exclude .cache --exclude dist \
  "$SRC/" "$WORK/"
cd "$WORK"

# Reinstala dependencias solo si cambió package-lock.json.
LOCK_HASH=$(sha1sum package-lock.json | cut -d' ' -f1)
if [ ! -d node_modules ] || [ "$(cat node_modules/.lock-hash 2>/dev/null)" != "$LOCK_HASH" ]; then
  echo ">> Instalando dependencias"
  npm ci --no-audit --no-fund
  echo "$LOCK_HASH" > node_modules/.lock-hash
fi

echo ">> Generando proyecto Android (expo prebuild)"
CI=1 npx expo prebuild --platform android --clean --no-install

echo ">> Compilando APK (la primera vez tarda bastante)"
cd android
./gradlew --no-daemon -q assembleRelease \
  -PreactNativeArchitectures=arm64-v8a,armeabi-v7a \
  -Porg.gradle.jvmargs="-Xmx3g -XX:MaxMetaspaceSize=768m" \
  -Pkotlin.daemon.jvmargs="-Xmx1g" \
  -Porg.gradle.workers.max=4 \
  -Pandroid.injected.signing.store.file="$SRC/keystore/gymbestie.jks" \
  -Pandroid.injected.signing.store.password="$PASS" \
  -Pandroid.injected.signing.key.alias=gymbestie \
  -Pandroid.injected.signing.key.password="$PASS"

mkdir -p "$SRC/builds"
cp app/build/outputs/apk/release/app-release.apk "$OUT"
echo ">> Listo: builds/gymbestie-v${VERSION}.apk"
