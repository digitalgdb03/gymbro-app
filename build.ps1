# Compila GymBestie con Docker (sin Android Studio) y deja el APK en builds\gymbestie-v<versión>.apk
# Usa la imagen compartida android-builder (D:\Development\Personal\android-builder) y sus volúmenes.
# La versión sale de app.json. Para un build nuevo, súbela antes:  npm run bump -- patch
# Uso: .\build.ps1   (o npm run build:apk)
$root = $PSScriptRoot
$builder = Join-Path (Split-Path $root -Parent) 'android-builder'

$image = docker image ls -q android-builder
if (-not $image) {
    Write-Host '>> Creando la imagen compartida android-builder (solo la primera vez)'
    & (Join-Path $builder 'build-image.ps1')
    if ($LASTEXITCODE -ne 0) { exit 1 }
}

docker run --rm `
    -v "${root}:/project" `
    -v "android-sdk:/opt/android-sdk" `
    -v "android-gradle:/root/.gradle" `
    -v "android-npm:/root/.npm" `
    -v "gymbestie-work:/work" `
    android-builder bash /project/docker/build.sh
if ($LASTEXITCODE -ne 0) { Write-Host 'La compilación falló'; exit 1 }

$ver = (Get-Content (Join-Path $root 'app.json') -Raw | ConvertFrom-Json).expo.version
Write-Host ">> APK listo en $root\builds\gymbestie-v$ver.apk"
