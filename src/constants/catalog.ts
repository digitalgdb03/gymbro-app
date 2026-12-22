/**
 * Lista base de grupos musculares y catálogo sugerido de ejercicios comunes.
 * Son solo sugerencias: el usuario puede renombrar, borrar o crear los suyos.
 */

export const BASE_MUSCLE_GROUPS = [
  'Cuádriceps',
  'Glúteo',
  'Femoral',
  'Aductores',
  'Abductores',
  'Pantorrilla',
  'Espalda',
  'Pecho',
  'Hombros',
  'Bíceps',
  'Tríceps',
  'Abdominales',
] as const;

export type SuggestedExercise = { name: string; group: (typeof BASE_MUSCLE_GROUPS)[number] };

const byGroup: Record<(typeof BASE_MUSCLE_GROUPS)[number], string[]> = {
  Cuádriceps: ['Prensa', 'Extensión de cuádriceps', 'Sentadilla', 'Sentadilla hack', 'Zancadas', 'Sentadilla búlgara'],
  Glúteo: ['Hip thrust', 'Patada de glúteo', 'Puente de glúteo', 'Sentadilla sumo'],
  Femoral: ['Femoral acostado', 'Femoral sentado', 'Peso muerto rumano', 'Peso muerto'],
  Aductores: ['Máquina de aductores'],
  Abductores: ['Máquina de abductores'],
  Pantorrilla: ['Pantorrilla de pie', 'Pantorrilla sentado', 'Pantorrilla en prensa'],
  Espalda: ['Jalón al pecho', 'Remo con polea', 'Remo con barra', 'Remo con mancuerna', 'Dominadas', 'Pullover en polea'],
  Pecho: ['Press de pecho', 'Press de banca', 'Press inclinado', 'Aperturas con mancuernas', 'Pec deck', 'Fondos'],
  Hombros: ['Press militar', 'Press de hombros con mancuernas', 'Elevación lateral', 'Elevación frontal', 'Pájaros'],
  Bíceps: ['Curl con barra', 'Curl con mancuernas', 'Curl martillo', 'Curl en polea', 'Curl predicador'],
  Tríceps: ['Extensión de tríceps en polea', 'Press francés', 'Patada de tríceps', 'Fondos de tríceps'],
  Abdominales: ['Crunch', 'Plancha', 'Elevación de piernas', 'Crunch en polea'],
};

export const SUGGESTED_EXERCISES: SuggestedExercise[] = BASE_MUSCLE_GROUPS.flatMap((group) =>
  byGroup[group].map((name) => ({ name, group })),
);
