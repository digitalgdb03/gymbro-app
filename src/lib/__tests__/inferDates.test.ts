import { readFileSync } from 'fs';
import { join } from 'path';

import { weekdayOf } from '../dates';
import { parseNotes } from '../importNotes';
import { inferDates } from '../inferDates';
import { normalizeName } from '../text';

const fixture = readFileSync(join(__dirname, '../../../docs/notas-block.txt'), 'utf8');

describe('inferDates con el block del autor (referencia mié 9-dic-2026)', () => {
  const { sessions } = parseNotes(fixture);
  const dates = inferDates(sessions, '2026-12-09');

  it('reparte las 19 sesiones en 6 semanas con las fechas exactas', () => {
    expect(dates).toEqual([
      // S1
      '2026-11-02', '2026-11-03', '2026-11-06',
      // S2
      '2026-11-10', '2026-11-11', '2026-11-12', '2026-11-13',
      // S3
      '2026-11-16', '2026-11-18', '2026-11-19', '2026-11-20',
      // S4
      '2026-11-23', '2026-11-24', '2026-11-25',
      // S5
      '2026-11-30', '2026-12-01', '2026-12-03',
      // S6
      '2026-12-08', '2026-12-09',
    ]);
  });

  it('cada fecha cae en el día de la semana de su bloque', () => {
    dates.forEach((date, i) => expect(weekdayOf(date)).toBe(sessions[i].weekday));
  });

  const progressOf = (name: string) =>
    sessions.flatMap((s) => s.entries.filter((e) => normalizeName(e.name) === name).map((e) => e.weight));

  it('progreso esperado de Prensa y Sumo', () => {
    expect(progressOf('prensa')).toEqual([70, 60, 60, 70, 70, 70, 75]);
    expect(progressOf('sumo')).toEqual([15, 15, 12.5, 17.5, 20, 20]);
  });
});

describe('inferDates', () => {
  it('si la referencia no cae en el día de la última sesión, usa el anterior', () => {
    // Referencia sábado 12-dic-2026; última sesión miércoles → 9-dic.
    expect(inferDates([{ weekday: 3, explicitDate: null }], '2026-12-12')).toEqual(['2026-12-09']);
  });

  it('respeta fechas explícitas y las usa de ancla', () => {
    const dates = inferDates(
      [
        { weekday: 1, explicitDate: null },
        { weekday: 1, explicitDate: { day: 2, month: 11, year: null } },
        { weekday: 3, explicitDate: null },
      ],
      '2026-12-09',
    );
    expect(dates).toEqual(['2026-10-26', '2026-11-02', '2026-12-09']);
  });

  it('una fecha explícita posterior a la referencia se ubica en el año anterior', () => {
    expect(
      inferDates([{ weekday: 4, explicitDate: { day: 31, month: 12, year: null } }], '2026-12-09'),
    ).toEqual(['2025-12-31']);
  });
});
