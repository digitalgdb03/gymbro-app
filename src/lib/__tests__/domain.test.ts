import { createBackup, parseBackup } from '../backup';
import { addDays, daysBetween, formatDaysAgo, nextWeekday, previousWeekday, weekdayOf } from '../dates';
import { rankDayExercises } from '../dayExercises';
import { buildImportSessions, buildNameMap, collectNames, groupNames } from '../importResolve';
import { formatSeconds, remainingSeconds } from '../timer';

describe('dates', () => {
  it('calcula días de la semana (1 = lunes)', () => {
    expect(weekdayOf('2026-12-07')).toBe(1);
    expect(weekdayOf('2026-12-13')).toBe(7);
  });

  it('suma días y cruza meses', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(daysBetween('2026-12-02', '2026-12-09')).toBe(7);
  });

  it('busca el día de la semana anterior / siguiente', () => {
    expect(previousWeekday('2026-12-09', 3, false)).toBe('2026-12-09');
    expect(previousWeekday('2026-12-09', 3, true)).toBe('2026-12-02');
    expect(nextWeekday('2026-12-12', 1)).toBe('2026-12-14');
  });

  it('formatea "hace N días"', () => {
    expect(formatDaysAgo(0)).toBe('hoy');
    expect(formatDaysAgo(1)).toBe('ayer');
    expect(formatDaysAgo(7)).toBe('hace 7 días');
  });
});

describe('rankDayExercises', () => {
  const history = [
    { exerciseId: 1, sessionId: 10, date: '2026-11-02' },
    { exerciseId: 2, sessionId: 10, date: '2026-11-02' },
    { exerciseId: 2, sessionId: 11, date: '2026-11-09' },
    { exerciseId: 3, sessionId: 11, date: '2026-11-09' },
  ];

  it('ordena por frecuencia y luego por la más reciente', () => {
    expect(rankDayExercises(history, [])).toEqual([2, 3, 1]);
  });

  it('quita las ocultas y agrega las manuales al final', () => {
    expect(
      rankDayExercises(history, [
        { exerciseId: 3, hidden: true, sort: 0 },
        { exerciseId: 9, hidden: false, sort: 1 },
        { exerciseId: 8, hidden: false, sort: 0 },
      ]),
    ).toEqual([2, 1, 8, 9]);
  });
});

describe('importResolve', () => {
  const sessions = [
    {
      weekday: 1 as const,
      explicitDate: null,
      entries: [
        { name: 'Pulldown', weight: 65, note: null },
        { name: 'Prensa', weight: 70, note: null },
      ],
    },
    {
      weekday: 2 as const,
      explicitDate: null,
      entries: [
        { name: 'Pull down', weight: 60, note: null },
        { name: 'prensa', weight: 60, note: null },
        { name: 'Pull down', weight: 60, note: null },
      ],
    },
  ];
  const names = collectNames(sessions);

  it('junta nombres iguales al normalizar', () => {
    expect(names).toEqual([
      { name: 'Pulldown', count: 1 },
      { name: 'Prensa', count: 2 },
      { name: 'Pull down', count: 2 },
    ]);
  });

  it('las fusiones aceptadas usan el nombre más usado', () => {
    const map = buildNameMap(names, [{ a: 'Pulldown', b: 'Pull down' }]);
    expect(map.get('pulldown')).toBe('Pull down');
    expect(map.get('pull down')).toBe('Pull down');
    expect(groupNames(names, [{ a: 'Pulldown', b: 'Pull down' }])).toHaveLength(2);
  });

  it('el usuario puede renombrar el grupo', () => {
    const map = buildNameMap(names, [], { Prensa: 'Prensa 45°' });
    const result = buildImportSessions(sessions, ['2026-11-02', '2026-11-03'], map);
    expect(result[1]).toEqual({
      date: '2026-11-03',
      weekday: 2,
      entries: [
        { name: 'Pull down', weight: 60, note: null },
        { name: 'Prensa 45°', weight: 60, note: null },
        { name: 'Pull down', weight: 60, note: null },
      ],
    });
  });
});

describe('backup', () => {
  const data = {
    settings: [{ key: 'progression_sessions', value: '2' }],
    muscle_groups: [{ id: 1, name: 'Pecho', sort: 0 }],
    exercises: [{ id: 1, name: 'Press', muscle_group_id: 1, increment: null, notes: null, archived: 0 }],
    plan_day_groups: [{ weekday: 1 as const, muscle_group_id: 1 }],
    plan_day_exercises: [],
    sessions: [{ id: 1, date: '2026-12-07', weekday: 1 as const, notes: null, source: 'app' as const }],
    session_entries: [{ id: 1, session_id: 1, exercise_id: 1, weight: 40, note: null, sort: 0 }],
    session_sets: [{ id: 1, entry_id: 1, sort: 0, weight: 40, reps: 12 }],
  };

  it('ida y vuelta', () => {
    const text = JSON.stringify(createBackup(data, new Date('2026-12-12T10:00:00Z')));
    expect(parseBackup(text).data).toEqual(data);
  });

  it('acepta respaldos viejos sin series', () => {
    const { session_sets: _omit, ...old } = data;
    const text = JSON.stringify({ ...createBackup(data), data: old });
    expect(parseBackup(text).data.session_sets).toEqual([]);
  });

  it('rechaza archivos que no son respaldos', () => {
    expect(() => parseBackup('hola')).toThrow('JSON');
    expect(() => parseBackup('{"app":"otra"}')).toThrow('GymBestie');
    expect(() =>
      parseBackup(JSON.stringify({ ...createBackup(data), data: { ...data, sessions: [{ id: 1 }] } })),
    ).toThrow('date');
  });
});

describe('timer', () => {
  it('formatea y calcula lo que falta', () => {
    expect(formatSeconds(90)).toBe('1:30');
    expect(formatSeconds(5)).toBe('0:05');
    expect(remainingSeconds(10_500, 10_000)).toBe(1);
    expect(remainingSeconds(9_000, 10_000)).toBe(0);
  });
});
