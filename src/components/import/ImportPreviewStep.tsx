import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PromptSheet } from '@/components/ui/PromptSheet';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { formatDate } from '@/lib/dates';
import type { ImportWizard } from '@/hooks/useImportWizard';
import { showError } from '@/services/dialogService';

import { ImportNameRow } from './ImportNameRow';
import { ImportSessionRow } from './ImportSessionRow';
import { MergeSuggestionRow } from './MergeSuggestionRow';

/** Paso 2: revisar fechas, fusiones y nombres antes de guardar. */
export function ImportPreviewStep({ wizard }: { wizard: ImportWizard }) {
  const [saving, setSaving] = useState(false);
  const [renaming, setRenaming] = useState<string | null>(null);
  const sessions = wizard.parsed?.sessions ?? [];
  const { dates } = wizard;

  const save = async () => {
    setSaving(true);
    try {
      await wizard.save();
    } catch (e) {
      showError(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen
      footer={
        <>
          <Button title={`Importar ${sessions.length} sesiones`} icon="check" onPress={save} loading={saving} />
          <Button title="Volver al texto" variant="ghost" onPress={() => wizard.setStep('text')} disabled={saving} />
        </>
      }>
      <Card style={styles.summary}>
        <AppText variant="title">{sessions.length} sesiones</AppText>
        <AppText tone="muted">
          Del {formatDate(dates[0])} al {formatDate(dates[dates.length - 1])} · {wizard.groups.length} ejercicios
        </AppText>
        {wizard.parsed?.ignoredLines.length ? (
          <AppText variant="caption" tone="muted">
            Se ignoran las líneas antes del primer día: {wizard.parsed.ignoredLines.join(', ')}
          </AppText>
        ) : null}
      </Card>

      {wizard.mergeSuggestions.length ? (
        <>
          <SectionHeader title="¿Son la misma máquina?" />
          <Card style={styles.list}>
            {wizard.mergeSuggestions.map((s) => (
              <MergeSuggestionRow
                key={`${s.a}|${s.b}`}
                suggestion={s}
                accepted={wizard.isMergeAccepted(s)}
                onToggle={() => wizard.toggleMerge(s)}
              />
            ))}
          </Card>
        </>
      ) : null}

      <SectionHeader title="Ejercicios" />
      <Card style={styles.list}>
        {wizard.groups.map((g) => {
          const name = wizard.finalName(g.canonical);
          const correction = wizard.corrections.get(g.canonical);
          return (
            <ImportNameRow
              key={g.canonical}
              finalName={name}
              members={g.members}
              count={g.count}
              exists={wizard.existsAlready(name)}
              correction={name === g.canonical ? correction : undefined}
              onAcceptCorrection={() => correction && wizard.rename(g.canonical, correction)}
              onRename={() => setRenaming(g.canonical)}
            />
          );
        })}
      </Card>

      <SectionHeader title="Fechas" />
      <AppText variant="caption" tone="muted">
        Si una semana no fuiste al gym, abre la sesión y mueve ese bloque una semana.
      </AppText>
      <Card style={styles.list}>
        {sessions.map((s, i) => (
          <ImportSessionRow
            key={i}
            index={i}
            weekday={s.weekday}
            date={dates[i]}
            entries={s.entries}
            outOfOrder={i > 0 && dates[i] <= dates[i - 1]}
            onChangeDate={(d) => wizard.setDate(i, d)}
            onShiftBlock={(days) => wizard.shiftBlock(i, days)}
          />
        ))}
      </Card>

      <PromptSheet
        visible={renaming !== null}
        title="Nombre del ejercicio"
        initialValue={renaming ? wizard.finalName(renaming) : ''}
        onClose={() => setRenaming(null)}
        onSubmit={(value) => {
          if (renaming) wizard.rename(renaming, value);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: { gap: 4 },
  list: { paddingVertical: 6 },
});
