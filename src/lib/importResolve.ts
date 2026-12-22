import { weekdayOf, type ISODate, type Weekday } from './dates';
import type { ParsedSession } from './importNotes';
import type { MergeSuggestion } from './similarity';
import { normalizeName } from './text';

export type NameCount = { name: string; count: number };

/** Nombres únicos (por nombre normalizado) con cuántas veces aparecen, en orden de aparición. */
export function collectNames(sessions: ParsedSession[]): NameCount[] {
  const map = new Map<string, NameCount>();
  for (const session of sessions) {
    for (const entry of session.entries) {
      const key = normalizeName(entry.name);
      const found = map.get(key);
      if (found) found.count++;
      else map.set(key, { name: entry.name, count: 1 });
    }
  }
  return Array.from(map.values());
}

/**
 * Agrupa los nombres según las fusiones aceptadas (unión transitiva) y elige
 * el nombre de cada grupo: el más usado (en empate, el más largo).
 * `overrides` permite que el usuario renombre (o acepte una corrección) por nombre de grupo.
 * Devuelve: nombre normalizado → nombre final.
 */
export function buildNameMap(
  names: NameCount[],
  acceptedMerges: Pick<MergeSuggestion, 'a' | 'b'>[],
  overrides: Record<string, string> = {},
): Map<string, string> {
  const parent = new Map<string, string>();
  const find = (k: string): string => {
    let root = k;
    while (parent.get(root) !== root) root = parent.get(root)!;
    parent.set(k, root);
    return root;
  };
  for (const n of names) parent.set(normalizeName(n.name), normalizeName(n.name));
  for (const m of acceptedMerges) {
    const ra = find(normalizeName(m.a));
    const rb = find(normalizeName(m.b));
    if (parent.has(ra) && parent.has(rb) && ra !== rb) parent.set(ra, rb);
  }

  const groups = new Map<string, NameCount[]>();
  for (const n of names) {
    const root = find(normalizeName(n.name));
    groups.set(root, [...(groups.get(root) ?? []), n]);
  }

  const result = new Map<string, string>();
  for (const members of groups.values()) {
    const best = [...members].sort((x, y) => y.count - x.count || y.name.length - x.name.length)[0];
    const finalName = overrides[best.name]?.trim() || best.name;
    for (const m of members) result.set(normalizeName(m.name), finalName);
  }
  return result;
}

/** Grupos resultantes: nombre canónico (antes de renombrar) → nombres originales que lo forman. */
export function groupNames(
  names: NameCount[],
  acceptedMerges: Pick<MergeSuggestion, 'a' | 'b'>[],
): { canonical: string; members: string[]; count: number }[] {
  const map = buildNameMap(names, acceptedMerges);
  const groups = new Map<string, { canonical: string; members: string[]; count: number }>();
  for (const n of names) {
    const canonical = map.get(normalizeName(n.name))!;
    const g = groups.get(canonical) ?? { canonical, members: [], count: 0 };
    g.members.push(n.name);
    g.count += n.count;
    groups.set(canonical, g);
  }
  return Array.from(groups.values());
}

export type ImportEntry = { name: string; weight: number | null; note: string | null };
export type ImportSession = { date: ISODate; weekday: Weekday; entries: ImportEntry[] };

/** Sesiones listas para guardar: con fecha y nombres finales. */
export function buildImportSessions(
  sessions: ParsedSession[],
  dates: ISODate[],
  nameMap: Map<string, string>,
): ImportSession[] {
  return sessions.map((session, i) => ({
    date: dates[i],
    weekday: weekdayOf(dates[i]),
    entries: session.entries.map((e) => ({
      name: nameMap.get(normalizeName(e.name)) ?? e.name,
      weight: e.weight,
      note: e.note,
    })),
  }));
}
