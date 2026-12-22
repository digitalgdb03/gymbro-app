import { readFileSync } from 'fs';
import { join } from 'path';

import { parseEntryLine, parseNotes } from '../importNotes';
import { parseDayLine } from '../weekdays';

const fixture = readFileSync(join(__dirname, '../../../docs/notas-block.txt'), 'utf8');

describe('parseDayLine', () => {
  it('reconoce días ignorando guion, espacios, mayúsculas y acentos', () => {
    expect(parseDayLine('-Lunes')).toEqual({ weekday: 1, explicitDate: null });
    expect(parseDayLine('Martes ')).toEqual({ weekday: 2, explicitDate: null });
    expect(parseDayLine(' Miércoles')).toEqual({ weekday: 3, explicitDate: null });
    expect(parseDayLine('MIERCOLES')).toEqual({ weekday: 3, explicitDate: null });
    expect(parseDayLine('sábado')).toEqual({ weekday: 6, explicitDate: null });
  });

  it('lee fechas explícitas', () => {
    expect(parseDayLine('Lunes 3/11')).toEqual({ weekday: 1, explicitDate: { day: 3, month: 11, year: null } });
    expect(parseDayLine('Martes 4-nov')).toEqual({ weekday: 2, explicitDate: { day: 4, month: 11, year: null } });
    expect(parseDayLine('Martes 4/11/2026')).toEqual({
      weekday: 2,
      explicitDate: { day: 4, month: 11, year: 2026 },
    });
  });

  it('no confunde ejercicios con días', () => {
    expect(parseDayLine('Prensa 70')).toBeNull();
    expect(parseDayLine('Gym')).toBeNull();
  });
});

describe('parseEntryLine', () => {
  it('separa nombre, peso y nota', () => {
    expect(parseEntryLine('Sumo 12.5 eran 15')).toEqual({ name: 'Sumo', weight: 12.5, note: 'eran 15' });
    expect(parseEntryLine('Hombros con mancuernas 5 y para terminar 2.5')).toEqual({
      name: 'Hombros con mancuernas',
      weight: 5,
      note: 'y para terminar 2.5',
    });
  });

  it('acepta coma decimal', () => {
    expect(parseEntryLine('Sancadas 7,5')).toEqual({ name: 'Sancadas', weight: 7.5, note: null });
  });

  it('ejercicio sin número → sin peso', () => {
    expect(parseEntryLine('Péndulo sin peso')).toEqual({ name: 'Péndulo sin peso', weight: null, note: null });
    expect(parseEntryLine('Jalón en polea hacia abajo')).toEqual({
      name: 'Jalón en polea hacia abajo',
      weight: null,
      note: null,
    });
  });

  it('nombre con número dentro: corta en el primer número', () => {
    expect(parseEntryLine('Barra con discos de 2.5')).toEqual({
      name: 'Barra con discos de',
      weight: 2.5,
      note: null,
    });
  });

  it('colapsa espacios del nombre', () => {
    expect(parseEntryLine('biset  jalón polea hacia arriba 4')?.name).toBe('biset jalón polea hacia arriba');
  });
});

describe('parseNotes con el block del autor', () => {
  const parsed = parseNotes(fixture);

  it('ignora el título "Gym"', () => {
    expect(parsed.ignoredLines).toEqual(['Gym']);
  });

  it('encuentra las 19 sesiones en orden', () => {
    expect(parsed.sessions.map((s) => s.weekday)).toEqual([
      1, 2, 5, 2, 3, 4, 5, 1, 3, 4, 5, 1, 2, 3, 1, 2, 4, 2, 3,
    ]);
  });

  it('lee las entradas de la primera sesión', () => {
    expect(parsed.sessions[0].entries).toEqual([
      { name: 'Abductores', weight: 65, note: null },
      { name: 'Sumo', weight: 15, note: null },
      { name: 'Sancadas', weight: 10, note: null },
      { name: 'Prensa', weight: 70, note: null },
    ]);
  });

  it('Sumo 12.5 trae la nota "eran 15" y Péndulo no tiene peso', () => {
    const all = parsed.sessions.flatMap((s) => s.entries);
    expect(all).toContainEqual({ name: 'Sumo', weight: 12.5, note: 'eran 15' });
    expect(all).toContainEqual({ name: 'Péndulo sin peso', weight: null, note: null });
  });
});
