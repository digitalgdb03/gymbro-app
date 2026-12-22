import { normalizeName } from '../text';

describe('normalizeName', () => {
  it('quita acentos y pasa a minúsculas', () => {
    expect(normalizeName('Miércoles')).toBe('miercoles');
    expect(normalizeName('PÉNDULO')).toBe('pendulo');
  });

  it('colapsa espacios y recorta extremos', () => {
    expect(normalizeName('  Pull   down  ')).toBe('pull down');
  });

  it('considera iguales variantes de escritura', () => {
    expect(normalizeName('Extensión de cuádriceps')).toBe(normalizeName('extension  de cuadriceps'));
  });
});
