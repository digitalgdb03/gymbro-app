import { StyleSheet } from 'react-native';

import { AppText } from './AppText';
import { Card } from './Card';
import { Icon, type IconName } from './Icon';
import { useTheme } from '@/hooks/useTheme';

type Props = { label: string; value: string; hint?: string; icon?: IconName; tone?: 'default' | 'primary' | 'success' | 'danger' };

/** Dato destacado (récord, último peso…). */
export function StatTile({ label, value, hint, icon, tone = 'default' }: Props) {
  const theme = useTheme();
  return (
    <Card style={styles.card}>
      {icon ? <Icon name={icon} color={theme.primary} size={18} /> : null}
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
      <AppText variant="title" tone={tone}>
        {value}
      </AppText>
      {hint ? (
        <AppText variant="caption" tone="muted">
          {hint}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, gap: 4, padding: 14 },
});
