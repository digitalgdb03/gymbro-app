import { readFileSync } from 'fs';
import { join } from 'path';

import { SUGGESTED_EXERCISES } from '@/constants/catalog';

import { parseNotes } from '../importNotes';
import { collectNames } from '../importResolve';
import { findCorrections, findMergeSuggestions, levenshtein } from '../similarity';

const fixture = readFileSync(join(__dirname, '../../../docs/notas-block.txt'), 'utf8');
const names = collectNames(parseNotes(fixture).sessions).map((n) => n.name);

const hasPair = (list: { a: string; b: string }[], x: string, y: string) =>
  list.some((s) => (s.a === x && s.b === y) || (s.a === y && s.b === x));

describe('levenshtein', () => {
  it('cuenta ediciones', () => {
    expect(levenshtein('gato', 'gato')).toBe(0);
    expect(levenshtein('gato', 'pato')).toBe(1);
    expect(levenshtein('', 'abc')).toBe(3);
  });
});

describe('findMergeSuggestions con el block del autor', () => {
  const suggestions = findMergeSuggestions(names);

  it('sugiere las fusiones que el autor aceptaría', () => {
    expect(hasPair(suggestions, 'Pulldown', 'Pull down')).toBe(true);
    expect(hasPair(suggestions, 'Femoral', 'Femoral acostado')).toBe(true);
    expect(hasPair(suggestions, 'Remo', 'Remo con polea')).toBe(true);
    expect(hasPair(suggestions, 'Aplausos', 'Aplausos con máquina')).toBe(true);
  });

  it('detecta typos entre nombres del propio block', () => {
    expect(hasPair(suggestions, 'Pull donw con polea', 'Pull down con polea')).toBe(true);
  });

  it('nombres iguales con distinta escritura no se repiten', () => {
    // "Prensa" y "prensa" son el mismo nombre: no hay sugerencia entre ellos.
    expect(suggestions.some((s) => s.a.toLowerCase() === s.b.toLowerCase())).toBe(false);
  });
});

describe('findCorrections', () => {
  it('sugiere "Hip thrust" para "Hit trush" y "Zancadas" para "Sancadas"', () => {
    const corrections = findCorrections(names, SUGGESTED_EXERCISES.map((e) => e.name));
    expect(corrections).toContainEqual({ from: 'Hit trush', to: 'Hip thrust' });
    expect(corrections).toContainEqual({ from: 'Sancadas', to: 'Zancadas' });
  });

  it('no sugiere nada si ya coincide', () => {
    expect(findCorrections(['Prensa'], ['prensa'])).toEqual([]);
  });
});
