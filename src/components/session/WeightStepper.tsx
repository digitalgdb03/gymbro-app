import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { Radius } from '@/constants/Colors';
import { formatNumber, parseWeightInput, roundWeight } from '@/lib/progression';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  value: number | null;
  step: number;
  onChange: (value: number | null) => void;
  /** Versión más pequeña, para las filas de series. */
  compact?: boolean;
};

/** Peso con botones −/+ (salto de la máquina). Al tocar el número se escribe con el teclado numérico. */
export function WeightStepper({ value, step, onChange, compact = false }: Props) {
  const buttonSize = compact ? 36 : 44;
  const theme = useTheme();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState('');

  useEffect(() => {
    if (!editing) setText(value === null ? '' : formatNumber(value));
  }, [value, editing]);

  const commit = () => {
    setEditing(false);
    if (text.trim() === '') onChange(null);
    else {
      const parsed = parseWeightInput(text);
      if (parsed !== null) onChange(parsed);
    }
  };

  const add = (delta: number) => {
    const next = roundWeight((value ?? 0) + delta);
    onChange(next <= 0 ? (delta < 0 ? null : next) : next);
  };

  return (
    <View style={[styles.row, compact && styles.compactRow]}>
      <IconButton icon="remove" label="Bajar peso" onPress={() => add(-step)} disabled={value === null} size={buttonSize} />
      <Pressable
        onPress={() => setEditing(true)}
        style={[
          styles.value,
          compact && styles.compactValue,
          { backgroundColor: theme.surfaceAlt, borderColor: editing ? theme.primary : theme.border },
        ]}>
        {editing ? (
          <TextInput
            value={text}
            onChangeText={setText}
            onBlur={commit}
            onSubmitEditing={commit}
            autoFocus
            selectTextOnFocus
            keyboardType="decimal-pad"
            returnKeyType="done"
            placeholder="Sin peso"
            placeholderTextColor={theme.textMuted}
            style={[styles.input, compact && styles.compactInput, { color: theme.text }]}
          />
        ) : (
          <AppText variant={compact ? 'subtitle' : 'title'} tone={value === null ? 'muted' : 'default'}>
            {value === null ? 'Sin peso' : `${formatNumber(value)} kg`}
          </AppText>
        )}
      </Pressable>
      <IconButton icon="add" label="Subir peso" onPress={() => add(step)} size={buttonSize} filled />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  value: {
    flex: 1,
    height: 48,
    borderRadius: Radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: { width: '100%', textAlign: 'center', fontSize: 22, fontWeight: '700' },
  compactRow: { gap: 6 },
  compactValue: { height: 40 },
  compactInput: { fontSize: 17 },
});
