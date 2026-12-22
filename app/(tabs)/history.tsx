import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Fragment } from 'react';

import { SessionListItem } from '@/components/history/SessionListItem';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { monthShortName } from '@/lib/dates';
import { useFocusData } from '@/hooks/useFocusData';
import { listSessions } from '@/services/sessionService';

const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

function monthLabel(date: string): string {
  const month = Number(date.slice(5, 7));
  return `${MONTHS[month - 1] ?? monthShortName(month)} ${date.slice(0, 4)}`;
}

export default function HistoryScreen() {
  const db = useSQLiteContext();
  const { data: sessions } = useFocusData(() => listSessions(db));

  if (!sessions) return <Screen>{null}</Screen>;

  if (sessions.length === 0) {
    return (
      <Screen>
        <EmptyState
          icon="calendar"
          title="Todavía no hay sesiones"
          message="Registra tu primera sesión desde Hoy o importa las notas de tu block."
          action={<Button title="Importar notas" icon="download" variant="secondary" onPress={() => router.push('/import')} />}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      {sessions.map((session, i) => {
        const month = monthLabel(session.date);
        const showMonth = i === 0 || monthLabel(sessions[i - 1].date) !== month;
        return (
          <Fragment key={session.id}>
            {showMonth ? <SectionHeader title={month} /> : null}
            <SessionListItem
              session={session}
              onPress={() => router.push({ pathname: '/session/[id]', params: { id: String(session.id) } })}
            />
          </Fragment>
        );
      })}
    </Screen>
  );
}
