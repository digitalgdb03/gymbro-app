# GymBro

App Android (Expo + React Native + TypeScript) para llevar el control de pesos y sesiones en el gym: dice qué toca hoy según el plan semanal, qué máquinas se usan normalmente ese día y con qué peso fue la última vez; registra sesiones, muestra el progreso e importa notas del block del celular.

## Reglas para trabajar en este proyecto
- **Responder siempre en español.**
- La idea ya está definida y aprobada en [docs/PLAN.md](docs/PLAN.md). Seguirla; si algo no está claro, preguntar antes de cambiar decisiones.
- **Estado actual:** solo existen la documentación y el repo git. El siguiente paso es el **paso 1 del "Orden de implementación"** de docs/PLAN.md (crear el proyecto Expo dentro de esta carpeta sin borrar `docs/`, `CLAUDE.md` ni `.git`).
- **Nada de los datos del autor se hardcodea**: nombres de ejercicios, grupos musculares y plan semanal son configurables por cada usuario. [docs/notas-block.txt](docs/notas-block.txt) es solo un caso de prueba (fixture de tests de importación).
- Datos solo en el celular (SQLite), un usuario por celular, sin cuentas. Pesos en kilos.
- Cada APK se guarda con la versión en el nombre: `builds/gymbro-vX.Y.Z.apk`; nunca sobrescribir uno anterior. Subir `version` y `android.versionCode` en `app.json` en cada build.
- Lógica de dominio (parser de notas, inferencia de fechas, regla de subir peso) en funciones puras en `src/lib/` con tests de Jest.
