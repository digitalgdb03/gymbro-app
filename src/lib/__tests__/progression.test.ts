import {
  defaultIncrement,
  formatWeight,
  parseWeightInput,
  resolveIncrement,
  suggestIncrease,
} from '../progression';

describe('suggestIncrease', () => {
  it('2 sesiones con el mismo peso → sugiere subir con el incremento de la máquina', () => {
    expect(suggestIncrease([40, 40], 2, 5)).toBe(45);
    expect(suggestIncrease([7.5, 7.5, 10], 2, 2.5)).toBe(10);
  });

  it('pesos distintos o pocas sesiones → no sugiere', () => {
    expect(suggestIncrease([45, 40], 2, 5)).toBeNull();
    expect(suggestIncrease([40], 2, 5)).toBeNull();
  });

  it('respeta N configurable', () => {
    expect(suggestIncrease([40, 40, 35], 3, 5)).toBeNull();
    expect(suggestIncrease([40, 40, 40], 3, 5)).toBe(45);
  });

  it('sin peso → no sugiere', () => {
    expect(suggestIncrease([null, null], 2, 5)).toBeNull();
  });
});

describe('resolveIncrement', () => {
  it('usa el configurado si existe', () => {
    expect(resolveIncrement(10, [60, 70], 'Prensa')).toBe(10);
  });

  it('deduce el menor salto del historial', () => {
    expect(resolveIncrement(null, [70, 60, 60, 70, 75], 'Prensa')).toBe(5);
    expect(resolveIncrement(null, [15, 15, 12.5, 17.5, 20], 'Sumo')).toBe(2.5);
  });

  it('sin historial: 5 en máquinas, 2.5 en mancuernas/barra', () => {
    expect(resolveIncrement(null, [40], 'Prensa')).toBe(5);
    expect(defaultIncrement('Patada con mancuernas')).toBe(2.5);
    expect(defaultIncrement('Barra con discos')).toBe(2.5);
  });
});

describe('formato y entrada de pesos', () => {
  it('formatea en kilos con coma decimal', () => {
    expect(formatWeight(7.5)).toBe('7,5 kg');
    expect(formatWeight(70)).toBe('70 kg');
    expect(formatWeight(null)).toBe('sin peso');
  });

  it('interpreta lo que escribe el usuario', () => {
    expect(parseWeightInput('7,5')).toBe(7.5);
    expect(parseWeightInput(' 70 ')).toBe(70);
    expect(parseWeightInput('abc')).toBeNull();
    expect(parseWeightInput('')).toBeNull();
  });
});
