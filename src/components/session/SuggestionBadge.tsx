import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { Radius } from '@/constants/Colors';
import { formatWeight } from '@/lib/progression';
import { useTheme } from '@/hooks/useTheme';

/** Aviso "Sube a 70 kg" cuando la regla de subir peso aplica. */
export function SuggestionBadge({ weight }: { weight: number }) {
  const theme = useTheme();
  return (
    <View style={[styles.badge, { backgroundColor: theme.successSoft }]}>
      <Icon name="trendingUp" color={theme.success} size={14} />
      <AppText variant="caption" tone="success" bold>
        Sube a {formatWeight(weight)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
});
