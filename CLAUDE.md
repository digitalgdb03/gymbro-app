# GymBestie

App Android (Expo + React Native + TypeScript) para llevar el control de pesos y sesiones en el gym: dice qué toca hoy según el plan semanal, qué máquinas se usan normalmente ese día y con qué peso fue la última vez; registra sesiones, muestra el progreso e importa notas del block del celular.

## Reglas para trabajar en este proyecto
- **Responder siempre en español.**
- La idea ya está definida y aprobada en [docs/PLAN.md](docs/PLAN.md). Seguirla; si algo no está claro, preguntar antes de cambiar decisiones.
- **Estado actual:** pasos 1–7 de la v1 implementados; último APK `builds/gymbestie-v1.0.1.apk` (2026-12-15: series peso+reps, sesión en curso y temporizador persistentes, máquinas recordadas por día, botones sobre la barra del celular). El usuario decide cuándo compilar.
- **Sin Android Studio.** Desarrollo: `npm start` + Expo Go en el celular, o `npm run web` (http://localhost:8090 si 8081 está ocupado; `metro.config.js` habilita SQLite en web). La vista web es solo para revisar.
- **APK con Docker:** `npm run build:apk` (= `build.ps1`) → imagen compartida `android-builder` (definida en `D:\Development\Personal\android-builder`, la misma para Walley y demás apps), volúmenes de Docker compartidos `android-sdk`, `android-gradle`, `android-npm` + `gymbestie-work` (node_modules/android de este proyecto). `docker/build.sh` instala lo que falte del SDK (Android 37, NDK, CMake), hace `expo prebuild` + `gradlew assembleRelease` firmado con `keystore/gymbestie.jks` (se crea la primera vez; respaldarla, sin ella no se puede actualizar la app). No crear imágenes ni SDK propios del proyecto. No compilar sin que el usuario lo pida.
- **Temas:** 4 paletas en `src/constants/Colors.ts` (por defecto 02 Modern Athletic), elegibles en Ajustes; usar siempre `useTheme()`. Logo del usuario en `assets/images/logo-original.png`.
- **Arquitectura por componentes y servicios, nunca todo en un archivo:**
  - `app/` — solo rutas de expo-router; las pantallas componen componentes y llaman hooks/servicios.
  - `src/components/` — UI reutilizable (`ui/` genéricos, `navigation/`, y carpetas por funcionalidad).
  - `src/services/` — casos de uso y acceso a datos (usan `src/db/`).
  - `src/db/` — esquema, migraciones, queries y seed de SQLite.
  - `src/lib/` — lógica de dominio pura + tests en `__tests__/`.
  - `src/hooks/`, `src/constants/`. Alias `@/*` → `src/*`.
- Usar `npx expo install` para dependencias. `expo-audio` reemplaza a `expo-av` (retirado en SDKs recientes).
- Antes de dar algo por terminado: `npm run typecheck` y `npm test`.
- **Nada de los datos del autor se hardcodea**: nombres de ejercicios, grupos musculares y plan semanal son configurables por cada usuario. [docs/notas-block.txt](docs/notas-block.txt) es solo un caso de prueba (fixture de tests de importación).
- Datos solo en el celular (SQLite), un usuario por celular, sin cuentas. Pesos en kilos.
- Cada APK se guarda con la versión en el nombre: `builds/gymbestie-vX.Y.Z.apk`; nunca sobrescribir uno anterior. Subir `version` y `android.versionCode` en `app.json` en cada build.
- Lógica de dominio (parser de notas, inferencia de fechas, regla de subir peso) en funciones puras en `src/lib/` con tests de Jest.
