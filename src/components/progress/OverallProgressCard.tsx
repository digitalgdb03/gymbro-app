import { StyleSheet, View } from 'react-native';

import { TrendChart } from '@/components/charts/TrendChart';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { formatNumber } from '@/lib/progression';
import { useTheme } from '@/hooks/useTheme';
import type { ProgressOverview } from '@/services/progressService';

type Props = { overview: ProgressOverview };

/** Resumen de todo: índice de fuerza promedio (100 % = inicio en cada máquina) y constancia. */
export function OverallProgressCard({ overview }: Props) {
  const theme = useTheme();
  const { change, weekly, improved, declined, same, totalSessions, sessionsPerWeek } = overview;
  const weeks = sessionsPerWeek.length;
  const perWeek = weeks ? totalSessions / weeks : 0;

  return (
    <Card style={styles.card}>
      <AppText variant="label" tone="muted">
        PROGRESO GENERAL
      </AppText>
      <View style={styles.headline}>
        <AppText variant="display" tone={change > 0 ? 'success' : change < 0 ? 'danger' : 'default'}>
          {change > 0 ? '+' : ''}
          {formatNumber(change)} %
        </AppText>
        <AppText variant="caption" tone="muted" style={styles.flex}>
          de fuerza promedio frente a tu primer registro en cada máquina
        </AppText>
      </View>

      {weekly.length > 1 ? (
        <TrendChart
          points={weekly}
          reference={100}
          formatValue={(v) => `${Math.round(v)}%`}
        />
      ) : (
        <AppText variant="caption" tone="muted">
          La gráfica aparece cuando tengas al menos dos semanas de registros.
        </AppText>
      )}

      <View style={styles.stats}>
        <Stat value={String(totalSessions)} label="sesiones" />
        <Stat value={formatNumber(Math.round(perWeek * 10) / 10)} label="por semana" />
        <Stat value={String(improved)} label="subieron" color={theme.success} />
        <Stat value={String(declined)} label="bajaron" color={declined ? theme.danger : undefined} />
        <Stat value={String(same)} label="igual" />
      </View>
    </Card>
  );
}

function Stat({ value, label, color }: { value: string; label: string; color?: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="subtitle" style={color ? { color } : undefined}>
        {value}
      </AppText>
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  headline: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  stats: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  stat: { alignItems: 'center' },
});
