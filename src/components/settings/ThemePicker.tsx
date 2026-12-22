import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { Radius, THEMES } from '@/constants/Colors';
import { useAppTheme, useTheme } from '@/hooks/useTheme';

/** Las 4 paletas con su muestra de colores; la elegida queda marcada. */
export function ThemePicker() {
  const { theme: current, setThemeId } = useAppTheme();
  const colors = useTheme();

  return (
    <View style={styles.grid}>
      {THEMES.map((t) => {
        const selected = t.id === current.id;
        return (
          <Pressable
            key={t.id}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => setThemeId(t.id)}
            style={({ pressed }) => [
              styles.option,
              {
                borderColor: selected ? colors.primary : colors.border,
                backgroundColor: colors.surfaceAlt,
                opacity: pressed ? 0.8 : 1,
              },
            ]}>
            <View style={styles.swatch}>
              {t.swatch.map((c) => (
                <View key={c} style={[styles.color, { backgroundColor: c }]} />
              ))}
            </View>
            <View style={styles.label}>
              <View style={styles.flex}>
                <AppText variant="label">{t.name}</AppText>
                <AppText variant="caption" tone="muted">
                  {t.description}
                </AppText>
              </View>
              {selected ? <Icon name="check" color={colors.primary} size={18} /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  option: { width: '48%', flexGrow: 1, borderRadius: Radius.md, borderWidth: 2, overflow: 'hidden' },
  swatch: { flexDirection: 'row', height: 44 },
  color: { flex: 1 },
  label: { flexDirection: 'row', alignItems: 'center', padding: 10, gap: 6 },
  flex: { flex: 1 },
});
