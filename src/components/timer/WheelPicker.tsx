import { useEffect, useRef } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Radius } from '@/constants/Colors';
import { useTheme } from '@/hooks/useTheme';

const ITEM_HEIGHT = 44;
const VISIBLE = 3;

type Props = {
  values: number[];
  value: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
  label: string;
};

/** Rueda vertical tipo reloj del celular. También se puede tocar un número para elegirlo. */
export function WheelPicker({ values, value, onChange, format = (v) => String(v).padStart(2, '0'), label }: Props) {
  const theme = useTheme();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const index = Math.max(0, values.indexOf(value));

  useEffect(() => {
    scrollRef.current?.scrollTo({ y: index * ITEM_HEIGHT, animated: false });
    // Solo al montar: luego la posición la maneja el usuario.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const settle = (y: number) => {
    const i = Math.min(values.length - 1, Math.max(0, Math.round(y / ITEM_HEIGHT)));
    scrollRef.current?.scrollTo({ y: i * ITEM_HEIGHT, animated: true });
    if (values[i] !== value) onChange(values[i]);
  };

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => settle(y), 140);
  };

  const select = (i: number) => {
    scrollRef.current?.scrollTo({ y: i * ITEM_HEIGHT, animated: true });
    onChange(values[i]);
  };

  return (
    <View style={styles.wrapper}>
      <View style={[styles.wheel, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
        <View
          pointerEvents="none"
          style={[styles.highlight, { borderColor: theme.primary, backgroundColor: theme.primarySoft }]}
        />
        <ScrollView
          ref={scrollRef}
          showsVerticalScrollIndicator={false}
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          onScroll={onScroll}
          scrollEventThrottle={32}
          nestedScrollEnabled
          contentContainerStyle={{ paddingVertical: ITEM_HEIGHT * Math.floor(VISIBLE / 2) }}>
          {values.map((v, i) => (
            <Pressable key={v} style={styles.item} onPress={() => select(i)}>
              <AppText variant="title" tone={v === value ? 'primary' : 'muted'}>
                {format(v)}
              </AppText>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <AppText variant="caption" tone="muted">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center', gap: 6 },
  wheel: { height: ITEM_HEIGHT * VISIBLE, width: 84, borderRadius: Radius.md, borderWidth: 1, overflow: 'hidden' },
  highlight: {
    position: 'absolute',
    left: 6,
    right: 6,
    top: ITEM_HEIGHT * Math.floor(VISIBLE / 2),
    height: ITEM_HEIGHT,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  item: { height: ITEM_HEIGHT, alignItems: 'center', justifyContent: 'center' },
});
