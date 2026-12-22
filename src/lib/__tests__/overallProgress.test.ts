import { computeOverallProgress, weekStart } from '../overallProgress';

describe('weekStart', () => {
  it('devuelve el lunes de la semana', () => {
    expect(weekStart('2026-12-09')).toBe('2026-12-07');
    expect(weekStart('2026-12-07')).toBe('2026-12-07');
    expect(weekStart('2026-12-13')).toBe('2026-12-07');
  });
});

describe('computeOverallProgress', () => {
  it('promedia el avance relativo de cada máquina, semana a semana', () => {
    const result = computeOverallProgress([
      // Prensa: 70 → 77 (+10 %)
      { points: [{ date: '2026-11-02', weight: 70 }, { date: '2026-11-09', weight: 77 }] },
      // Pecho: 2.5 → 2.5 (igual)
      { points: [{ date: '2026-11-03', weight: 2.5 }, { date: '2026-11-10', weight: 2.5 }] },
    ]);
    expect(result.weekly).toEqual([
      { date: '2026-11-02', value: 100 },
      { date: '2026-11-09', value: 105 },
    ]);
    expect(result.change).toBe(5);
    expect(result).toMatchObject({ improved: 1, declined: 0, same: 1 });
  });

  it('usa el último peso conocido si una semana no se hizo la máquina', () => {
    const result = computeOverallProgress([
      { points: [{ date: '2026-11-02', weight: 50 }, { date: '2026-11-16', weight: 60 }] },
    ]);
    expect(result.weekly.map((w) => w.value)).toEqual([100, 100, 120]);
  });

  it('una máquina empezada después entra al índice desde su primera semana', () => {
    const result = computeOverallProgress([
      { points: [{ date: '2026-11-02', weight: 40 }, { date: '2026-11-09', weight: 44 }] },
      { points: [{ date: '2026-11-09', weight: 10 }] },
    ]);
    // semana 1: solo la primera (100); semana 2: (110 + 100) / 2
    expect(result.weekly.map((w) => w.value)).toEqual([100, 105]);
  });

  it('sin datos', () => {
    expect(computeOverallProgress([])).toEqual({ weekly: [], change: 0, improved: 0, declined: 0, same: 0 });
  });
});
