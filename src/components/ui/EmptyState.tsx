import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/hooks/useTheme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type Props = { icon: IconName; title: string; message?: string; action?: ReactNode };

export function EmptyState({ icon, title, message, action }: Props) {
  const theme = useTheme();
  return (
    <View style={styles.box}>
      <View style={[styles.iconWrap, { backgroundColor: theme.primarySoft }]}>
        <Icon name={icon} color={theme.primary} size={30} />
      </View>
      <AppText variant="subtitle" style={styles.center}>
        {title}
      </AppText>
      {message ? (
        <AppText tone="muted" style={styles.center}>
          {message}
        </AppText>
      ) : null}
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: 10, paddingVertical: 32, paddingHorizontal: 16 },
  iconWrap: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
});
