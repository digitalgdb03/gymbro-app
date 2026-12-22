import { normalizeName } from './text';

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const curr = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = curr;
  }
  return prev[b.length];
}

/** Similitud entre 0 y 1 de dos nombres ya normalizados. */
export function similarity(a: string, b: string): number {
  const max = Math.max(a.length, b.length);
  return max === 0 ? 1 : 1 - levenshtein(a, b) / max;
}

/** Nombre normalizado sin espacios: "Pull down" y "Pulldown" quedan iguales. */
export function compactName(name: string): string {
  return normalizeName(name).replace(/ /g, '');
}

export type MergeReason = 'same' | 'typo' | 'prefix';

export type MergeSuggestion = {
  a: string;
  b: string;
  reason: MergeReason;
};

const TYPO_THRESHOLD = 0.85;

/**
 * Pares de nombres que podrían ser el mismo ejercicio:
 * - 'same': iguales sin espacios ("Pulldown" / "Pull down")
 * - 'typo': casi iguales ("Pull donw con polea" / "Pull down con polea")
 * - 'prefix': uno es el otro con más palabras ("Remo" / "Remo con polea")
 * Son solo sugerencias: el usuario decide.
 */
export function findMergeSuggestions(names: string[]): MergeSuggestion[] {
  const unique = Array.from(new Map(names.map((n) => [normalizeName(n), n])).values());
  const suggestions: MergeSuggestion[] = [];
  for (let i = 0; i < unique.length; i++) {
    for (let j = i + 1; j < unique.length; j++) {
      const a = unique[i];
      const b = unique[j];
      const na = normalizeName(a);
      const nb = normalizeName(b);
      let reason: MergeReason | null = null;
      if (compactName(a) === compactName(b)) reason = 'same';
      else if (similarity(na, nb) >= TYPO_THRESHOLD) reason = 'typo';
      else if (nb.startsWith(na + ' ') || na.startsWith(nb + ' ')) reason = 'prefix';
      if (reason) suggestions.push({ a, b, reason });
    }
  }
  return suggestions;
}

export type CorrectionSuggestion = { from: string; to: string };

const CORRECTION_THRESHOLD = 0.65;

/**
 * Para cada nombre, el nombre conocido (catálogo o ejercicios existentes) más
 * parecido si se parece lo suficiente pero no es igual ("Hit trush" → "Hip thrust").
 */
export function findCorrections(names: string[], known: string[]): CorrectionSuggestion[] {
  const knownNormalized = known.map((k) => ({ name: k, norm: normalizeName(k) }));
  const result: CorrectionSuggestion[] = [];
  for (const name of names) {
    const norm = normalizeName(name);
    if (knownNormalized.some((k) => k.norm === norm || compactName(k.name) === compactName(name))) continue;
    let best: { name: string; score: number } | null = null;
    for (const k of knownNormalized) {
      const score = similarity(norm, k.norm);
      if (score >= CORRECTION_THRESHOLD && (!best || score > best.score)) best = { name: k.name, score };
    }
    if (best) result.push({ from: name, to: best.name });
  }
  return result;
}
