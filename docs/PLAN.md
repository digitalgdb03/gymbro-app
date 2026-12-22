# GymBestie — Plan del proyecto

## Contexto
El usuario lleva el control del gym en el block de notas del celular:
- **Plan semanal** por grupo muscular (su ejemplo: Lun cuádriceps+aductores+pantorrilla; Mar espalda+bíceps+tríceps+abdominales; Mié glúteo+femoral+pantorrilla; Jue pectorales+hombros+abdominales; Vie cuádriceps+aductores+glúteo). Es solo una guía: cada usuario arma el suyo.
- **Registro por sesión**: una línea con el día y debajo líneas `Máquina peso` (ver `docs/notas-block.txt`).

Objetivo: app Android nativa, datos solo en el celular, que al abrirla diga **qué toca hoy**, qué máquinas se usan normalmente ese día y **con qué peso fue la última vez**; permita anotar la sesión, ver el progreso e importar las notas existentes con sus fechas.

## Stack
- **Expo (React Native) + TypeScript**, **expo-router** (tabs), **expo-sqlite** (BD local), **react-native-gifted-charts** (gráficas), **expo-file-system + expo-sharing + expo-document-picker** (respaldo JSON), **expo-notifications / expo-haptics / expo-av** (temporizador).
- Desarrollo: `npx expo start` + Expo Go en el celular (sin Android Studio); `npm run web` para revisar en el navegador.
- APK: compilado localmente con **Docker** usando la imagen compartida `android-builder` (la misma de Walley y demás apps): `npm run build:apk` → `build.ps1` + `docker/build.sh` (expo prebuild + Gradle, firmado con `keystore/`).
- Nombre visible **GymBestie**, package `com.gymbestie.app`. Carpeta `d:\Development\Personal\gymbro-app`.
- **Versionado**: `version` (semver) + `android.versionCode` incremental en `app.json`. Cada APK se guarda como `builds/gymbestie-vX.Y.Z.apk` (script `npm run build:apk` que compila y renombra); nunca se sobrescriben APKs anteriores. `builds/` ignorada en git.

## Decisiones
- **Un usuario por celular**, sin cuentas ni perfiles. Todo local.
- **Todo configurable por el usuario**: ejercicios/máquinas, grupos musculares, plan semanal, incrementos, regla de subir peso. Nada de los datos del autor se hardcodea; son solo casos de prueba. Crear, renombrar, fusionar y borrar ejercicios y grupos.
- **Catálogo sugerido** de ejercicios comunes por grupo muscular y **lista base de grupos** (Cuádriceps, Glúteo, Femoral, Aductores, Abductores, Pantorrilla, Espalda, Pecho, Hombros, Bíceps, Tríceps, Abdominales), editables.
- **Onboarding**: al primer uso el usuario arma su plan semanal (grupos por día). Editable en Ajustes.
- **Plan fijo por día**: cada día muestra siempre su rutina, aunque se haya saltado un día.
- **Días sin plan** (ej. fin de semana): "Descanso" + próximo día de gym, con opción de elegir cualquier rutina y entrenar igual.
- **Máquinas de "Hoy"**: automáticas del historial de ese día de la semana, ordenadas por frecuencia; se pueden quitar/agregar.
- **Registro: solo peso** por máquina (sin series ni reps), en **kilos**. Ejercicio sin peso permitido. Nota opcional por ejercicio y por sesión.
- **Captura de peso**: último peso precargado; botones −/+ con el salto de la máquina; tocando el número se abre teclado numérico.
- **Sesión = un día de gym.**
- **Sugerir subir peso**: si una máquina tuvo el mismo peso en sus últimas **N sesiones donde aparece** (por defecto N=2, configurable; pueden ser días distintos, ej. lunes y viernes), sugiere subir. Incremento **por máquina**: deducido del historial (menor salto registrado; si no hay, 5 en máquinas y 2.5 en mancuernas/barra), editable.
- **Temporizador de descanso** tipo temporizador del celular: minutos/segundos libres (ruedas), iniciar/pausar/reiniciar, vibra y suena al terminar, funciona con pantalla bloqueada (notificación), recuerda el último tiempo.
- **Bisets**: parte del nombre del ejercicio, sin lógica especial.
- **Apariencia**: 4 temas elegibles en Ajustes (01 Dark Energy, 02 Modern Athletic, 03 Minimalist Clean, 04 Power Crimson); por defecto **02 Modern Athletic**. En web la app se muestra centrada con ancho de celular.
- Fuera de alcance por ahora: series/reps, ficha/foto por máquina, peso corporal/medidas, cardio, sincronización en la nube.

## Modelo de datos (SQLite)
- `settings(key, value)` — N sesiones para subir peso, último tiempo de descanso, onboarding completado…
- `muscle_groups(id, name, sort)`
- `exercises(id, name, muscle_group_id NULL, increment NULL, notes, archived)`
- `plan_day_groups(weekday 1-7, muscle_group_id)` — qué grupos tocan cada día.
- `plan_day_exercises(weekday, exercise_id, sort, hidden)` — ajustes manuales a las máquinas sugeridas del día.
- `sessions(id, date, weekday, notes, source 'app'|'import')`
- `session_entries(id, session_id, exercise_id, weight NULL, note, sort)`

## Pantallas
1. **Hoy** (inicio): día + grupos; máquinas habituales con "última vez: 65 kg (hace 7 días)" y aviso de subir peso. Botón **Empezar sesión**. Sin plan → Descanso + elegir rutina.
2. **Sesión en curso**: máquinas del día con peso precargado (−/+ y teclado), agregar máquina (buscador/crear), notas, temporizador de descanso. Guardar.
3. **Historial**: sesiones por fecha; detalle editable/borrable.
4. **Progreso**: elegir máquina → gráfica de peso en el tiempo + récord personal.
5. **Ajustes**: plan semanal, ejercicios y grupos (crear/renombrar/fusionar/borrar), incrementos, regla de subir peso, **Importar notas**, exportar/importar respaldo JSON.
6. **Onboarding**: bienvenida + armar plan semanal (+ opción de importar notas).

## Importar notas
`src/lib/importNotes.ts` (función pura, testeable):
- Línea que es un día (`-Lunes`, `Martes `, ` Miércoles`… ignorando guion, espacios, mayúsculas y acentos) → nueva sesión. Puede traer fecha explícita (`Lunes 3/11`, `Martes 4-nov`).
- Línea antes del primer día (ej. título `Gym`) → se ignora.
- Línea de ejercicio: nombre = texto hasta el **primer número**; peso = ese número (`7.5` o `7,5`); el resto de la línea = nota del ejercicio (`Sumo 12.5 eran 15` → 12.5 + nota "eran 15"; `Hombros con mancuernas 5 y para terminar 2.5` → 5 + nota). Sin número → ejercicio sin peso (`Péndulo sin peso`, `Jalón en polea hacia abajo`). Nombres con número dentro (`Barra con discos de 2.5`) → se trata igual: ejercicio "Barra con discos de", peso 2.5; el usuario puede renombrar en la vista previa.
- Normaliza para comparar (minúsculas, sin acentos, espacios colapsados) pero conserva el nombre original del usuario.

`inferDates()`:
- Las notas están en orden cronológico y solo dicen el día de la semana. Se pide **fecha de referencia** = fecha de la última entrada (por defecto hoy; el usuario pone la fecha de su nota).
- De la última sesión hacia la primera: cada bloque recibe la fecha más reciente con ese día de la semana **estrictamente anterior** a la del bloque siguiente (así se reparte en semanas solo).
- Fechas explícitas se respetan y sirven de ancla.
- Limitación: semanas completas sin ir no se detectan → la vista previa permite corregir fechas una a una o desplazar un bloque.

**Vista previa** antes de guardar: sesiones con fecha (editables), ejercicios detectados, **sugerencias de fusión** por similitud de nombre (el usuario acepta o no) y **sugerencias de corrección** de typos (ej. "Hit trush" → "Hip thrust"), siempre opcionales; el nombre final es el del usuario. La importación no crea el plan semanal.

### Caso de prueba: block del autor (`docs/notas-block.txt`)
- Con referencia **Mié 9-dic-2026** → 19 sesiones en 6 semanas, del **Lun 2-nov-2026** al **Mié 9-dic-2026**:
  S1 Lun 2, Mar 3, Vie 6 nov · S2 Mar 10, Mié 11, Jue 12, Vie 13 · S3 Lun 16, Mié 18, Jue 19, Vie 20 · S4 Lun 23, Mar 24, Mié 25 · S5 Lun 30-nov, Mar 1-dic, Jue 3-dic · S6 Mar 8, Mié 9-dic.
- Fusiones que el autor aceptaría: Pulldown = Pull down; Femoral = Femoral acostado; Remo = Remo con polea; Aplausos = Aplausos con máquina. Separados: Pantorrilla / Pantorrilla máquina / Pantorrilla sentada; Pull down con polea; Femoral sentado; Aplausos con mancuernas; Aplausos de espalda.
- Progreso esperado: Prensa 70 → 60 → 60 → 70 → 70 → 70 → 75; Sumo 15 → 15 → 12.5 → 17.5 → 20 → 20.

## Estructura
```
gymbro-app/
  app/_layout.tsx
  app/(tabs)/index.tsx        # Hoy
  app/(tabs)/history.tsx
  app/(tabs)/progress.tsx
  app/(tabs)/settings.tsx
  app/session/[id].tsx        # sesión en curso / edición
  app/import.tsx
  app/onboarding.tsx
  src/db/schema.ts, src/db/queries.ts, src/db/seed.ts   # seed = grupos base + catálogo sugerido
  src/lib/importNotes.ts (+ __tests__)
  src/lib/inferDates.ts (+ __tests__)
  src/lib/progression.ts (+ __tests__)                  # regla de subir peso
  src/lib/backup.ts
  scripts/build-apk.*                                    # compila y guarda builds/gymbestie-vX.Y.Z.apk
  docs/PLAN.md, docs/notas-block.txt
```

## Orden de implementación
1. Crear el proyecto Expo (plantilla tabs, TypeScript) **dentro de esta carpeta** sin perder `docs/`, `CLAUDE.md` ni `.git` (p. ej. crearlo en una carpeta temporal y mover los archivos aquí). Instalar dependencias. Configurar nombre GymBestie y package.
2. Esquema SQLite + migraciones + seed (grupos base y catálogo sugerido).
3. Onboarding (plan semanal) + pantalla Hoy + Sesión con temporizador (núcleo del uso diario).
4. Historial y Progreso (gráfica) + regla de subir peso.
5. Parser de importación + `inferDates` + pantalla de vista previa.
6. Ajustes (ejercicios, grupos, plan, incrementos) + respaldo JSON.
7. Build del APK con Docker (`build.ps1`, `docker/`) + `npm run bump` para subir versión; APK con versión en el nombre.

## Verificación
- Jest: `importNotes` y `inferDates` con `docs/notas-block.txt` (19 sesiones, fechas exactas de arriba, `Sumo 12.5` con nota "eran 15", `Péndulo sin peso` sin peso, `Gym` ignorado); `progression` (2 sesiones iguales → sugiere subir con el incremento de la máquina).
- Expo Go en el celular: onboarding, importar notas, revisar Hoy un lunes (Abductores, Sumo, Prensa, Extensión… con últimos pesos) y un sábado (Descanso + elegir rutina).
- Registrar una sesión, verla en Historial y en la gráfica de Progreso.
- Temporizador con pantalla bloqueada.
- Exportar respaldo, borrar datos, restaurar.
- Generar APK, comprobar que se guarda como `builds/gymbestie-v1.0.0.apk` e instalarlo.
