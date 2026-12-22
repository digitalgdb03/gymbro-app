import { addDays, weekdayOf, type ISODate } from './dates';
import { roundWeight } from './progression';

export type WeightSeries = { points: { date: ISODate; weight: number }[] };

export type IndexPoint = { date: ISODate; value: number };

export type OverallSummary = {
  /** Índice semanal: promedio de (peso actual / primer peso) de cada máquina, en %. 100 = inicio. */
  weekly: IndexPoint[];
  /** Cambio total del índice en puntos porcentuales (ej. 12 = +12 %). */
  change: number;
  improved: number;
  declined: number;
  same: number;
};

/** Lunes de la semana de una fecha. */
export function weekStart(date: ISODate): ISODate {
  return addDays(date, -(weekdayOf(date) - 1));
}

/**
 * Índice de fuerza general. Cada máquina se compara contra su primer peso (para poder
 * promediar máquinas de 2,5 kg con otras de 70 kg). En cada semana se usa el último peso
 * conocido de cada máquina que ya se había empezado, así la línea no salta cuando una
 * semana no tocó alguna máquina.
 */
export function computeOverallProgress(series: WeightSeries[]): OverallSummary {
  const usable = series
    .map((s) => [...s.points].sort((a, b) => a.date.localeCompare(b.date)))
    .filter((points) => points.length > 0 && points[0].weight > 0);

  let improved = 0;
  let declined = 0;
  let same = 0;
  for (const points of usable) {
    const diff = points[points.length - 1].weight - points[0].weight;
    if (diff > 0) improved++;
    else if (diff < 0) declined++;
    else same++;
  }

  if (usable.length === 0) return { weekly: [], change: 0, improved, declined, same };

  const allDates = usable.flatMap((p) => p.map((x) => x.date)).sort();
  const firstWeek = weekStart(allDates[0]);
  const lastWeek = weekStart(allDates[allDates.length - 1]);

  const weekly: IndexPoint[] = [];
  for (let week = firstWeek; week <= lastWeek; week = addDays(week, 7)) {
    const weekEnd = addDays(week, 6);
    const ratios: number[] = [];
    for (const points of usable) {
      let latest: number | null = null;
      for (const p of points) {
        if (p.date > weekEnd) break;
        latest = p.weight;
      }
      if (latest !== null) ratios.push(latest / points[0].weight);
    }
    if (ratios.length > 0) {
      weekly.push({ date: week, value: roundWeight((ratios.reduce((a, b) => a + b, 0) / ratios.length) * 100) });
    }
  }

  const change = weekly.length ? roundWeight(weekly[weekly.length - 1].value - 100) : 0;
  return { weekly, change, improved, declined, same };
}
