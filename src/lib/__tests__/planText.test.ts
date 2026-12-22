import { BASE_MUSCLE_GROUPS } from '@/constants/catalog';

import { matchGroupName, parsePlanText } from '../planText';

const groups = BASE_MUSCLE_GROUPS.map((name, i) => ({ id: i + 1, name }));

describe('parsePlanText', () => {
  it('lee "Día: grupo, grupo y grupo"', () => {
    const result = parsePlanText(`Lunes: Cuádriceps, Aductores y Pantorrilla
Martes: Espalda, Bíceps, Tríceps, Abdominales`);
    expect(result.days).toEqual([
      { weekday: 1, groups: ['Cuádriceps', 'Aductores', 'Pantorrilla'] },
      { weekday: 2, groups: ['Espalda', 'Bíceps', 'Tríceps', 'Abdominales'] },
    ]);
    expect(result.ignored).toEqual([]);
  });

  it('lee el formato de notas "Lun cuádriceps+aductores+pantorrilla"', () => {
    expect(parsePlanText('Lun cuádriceps+aductores+pantorrilla').days).toEqual([
      { weekday: 1, groups: ['Cuádriceps', 'Aductores', 'Pantorrilla'] },
    ]);
    expect(parsePlanText('Mié. glúteo / femoral / pantorrilla').days).toEqual([
      { weekday: 3, groups: ['Glúteo', 'Femoral', 'Pantorrilla'] },
    ]);
  });

  it('descanso deja el día vacío', () => {
    expect(parsePlanText('Sábado: descanso').days).toEqual([{ weekday: 6, groups: [] }]);
  });

  it('ignora líneas que no son días', () => {
    expect(parsePlanText('Mi rutina\nJueves: pecho').ignored).toEqual(['Mi rutina']);
  });
});

describe('matchGroupName', () => {
  it('reconoce acentos, plurales y sinónimos', () => {
    expect(matchGroupName('cuadriceps', groups)?.name).toBe('Cuádriceps');
    expect(matchGroupName('Glúteos', groups)?.name).toBe('Glúteo');
    expect(matchGroupName('pectorales', groups)?.name).toBe('Pecho');
    expect(matchGroupName('hombro', groups)?.name).toBe('Hombros');
    expect(matchGroupName('Femorales', groups)?.name).toBe('Femoral');
  });

  it('devuelve null si no existe', () => {
    expect(matchGroupName('Antebrazo', groups)).toBeNull();
  });
});
