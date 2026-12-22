import { makeISODate, previousWeekday, yearOf, type ISODate, type Weekday } from './dates';
import type { ExplicitDate } from './weekdays';

export type DatableSession = {
  weekday: Weekday;
  explicitDate: ExplicitDate | null;
};

/** Ubica una fecha explícita sin año en el año más cercano que no supere `limit`. */
function resolveExplicit(date: ExplicitDate, limit: ISODate, strict: boolean): ISODate {
  if (date.year !== null) return makeISODate(date.year, date.month, date.day);
  const candidate = makeISODate(yearOf(limit), date.month, date.day);
  const tooLate = strict ? candidate >= limit : candidate > limit;
  return tooLate ? makeISODate(yearOf(limit) - 1, date.month, date.day) : candidate;
}

/**
 * Asigna fecha a cada sesión (en orden cronológico) a partir de la fecha de
 * referencia, que es la fecha de la última sesión de las notas.
 *
 * De la última hacia la primera: cada sesión recibe la fecha más reciente con su
 * día de la semana que sea estrictamente anterior a la de la sesión siguiente.
 * Las fechas explícitas se respetan y sirven de ancla para las anteriores.
 */
export function inferDates(sessions: DatableSession[], reference: ISODate): ISODate[] {
  const dates: ISODate[] = new Array(sessions.length);
  let limit = reference;
  let strict = false; // la última sesión puede caer justo en la fecha de referencia

  for (let i = sessions.length - 1; i >= 0; i--) {
    const session = sessions[i];
    const date = session.explicitDate
      ? resolveExplicit(session.explicitDate, limit, strict)
      : previousWeekday(limit, session.weekday, strict);
    dates[i] = date;
    limit = date;
    strict = true;
  }
  return dates;
}
