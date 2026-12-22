import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import { normalizeName } from '@/lib/text';

import { AppText } from './AppText';
import { ListRow } from './ListRow';
import { Sheet } from './Sheet';
import { TextField } from './TextField';

export type Option = { id: number; label: string; subtitle?: string };

type Props = {
  visible: boolean;
  title: string;
  options: Option[];
  onClose: () => void;
  onPick: (option: Option) => void;
};

/** Select con buscador: se escribe arriba y la lista se filtra al instante. */
export function OptionPickerSheet({ visible, title, options, onClose, onPick }: Props) {
  const [query, setQuery] = useState('');
  useEffect(() => {
    if (visible) setQuery('');
  }, [visible]);

  const q = normalizeName(query);
  const filtered = options.filter((o) => normalizeName(o.label).includes(q));

  return (
    <Sheet visible={visible} title={title} onClose={onClose}>
      <TextField placeholder="Escribe para filtrar…" value={query} onChangeText={setQuery} autoFocus autoCorrect={false} />
      {filtered.map((o) => (
        <ListRow
          key={o.id}
          title={o.label}
          subtitle={o.subtitle}
          onPress={() => {
            onPick(o);
            onClose();
          }}
        />
      ))}
      {filtered.length === 0 ? (
        <AppText tone="muted" style={styles.empty}>
          Nada coincide con "{query.trim()}"
        </AppText>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  empty: { textAlign: 'center', paddingVertical: 12 },
});
