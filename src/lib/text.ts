/**
 * Normaliza un texto para comparar nombres de ejercicios/grupos:
 * minúsculas, sin acentos y con los espacios colapsados.
 * El nombre original del usuario se conserva aparte; esto solo sirve para comparar.
 */
export function normalizeName(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}
