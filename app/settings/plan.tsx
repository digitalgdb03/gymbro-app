import { router } from 'expo-router';
import { useState } from 'react';

import { WeekPlanEditor } from '@/components/plan/WeekPlanEditor';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { useWeekPlanEditor } from '@/hooks/useWeekPlanEditor';
import { showError } from '@/services/dialogService';

export default function PlanSettingsScreen() {
  const editor = useWeekPlanEditor();
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await editor.save();
      router.back();
    } catch (e) {
      showError(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen footer={<Button title="Guardar plan" icon="check" onPress={save} loading={saving} disabled={!editor.dirty} />}>
      <AppText tone="muted">
        Toca un día para elegir sus grupos musculares, o pega tu plan como texto. Sin grupos = descanso.
      </AppText>
      {editor.loading ? null : (
        <WeekPlanEditor groups={editor.groups} plan={editor.plan} onToggle={editor.toggleGroup} onAddGroup={editor.addGroup} onApplyText={editor.applyPlanText} />
      )}
    </Screen>
  );
}
