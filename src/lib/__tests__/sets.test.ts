import { countedWeight, DEFAULT_REPS, nextSet } from '../sets';

describe('series', () => {
  it('la primera serie arranca con el último peso y 12 repeticiones', () => {
    expect(nextSet(undefined, 28)).toEqual({ weight: 28, reps: DEFAULT_REPS });
    expect(nextSet(undefined, null)).toEqual({ weight: null, reps: 12 });
  });

  it('una serie nueva copia la anterior', () => {
    expect(nextSet({ weight: 30, reps: 10 }, 28)).toEqual({ weight: 30, reps: 10 });
    expect(nextSet({ weight: 30, reps: null }, 28)).toEqual({ weight: 30, reps: 12 });
  });

  it('cuenta el peso de la última serie con peso', () => {
    expect(
      countedWeight([
        { weight: 28, reps: 12 },
        { weight: 28, reps: 12 },
        { weight: 32, reps: 8 },
      ]),
    ).toBe(32);
    expect(countedWeight([{ weight: 28, reps: 12 }, { weight: null, reps: 12 }])).toBe(28);
    expect(countedWeight([])).toBeNull();
  });
});
