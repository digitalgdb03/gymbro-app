import { useEffect, useState } from 'react';

import { showError } from '@/services/dialogService';

import { Button } from './Button';
import { Sheet } from './Sheet';
import { TextField } from './TextField';

type Props = {
  visible: boolean;
  title: string;
  label?: string;
  placeholder?: string;
  initialValue?: string;
  confirmLabel?: string;
  keyboardType?: 'default' | 'decimal-pad';
  onClose: () => void;
  /** Si lanza un error, se muestra y la hoja queda abierta. */
  onSubmit: (value: string) => Promise<void> | void;
};

/** Hoja para pedir un texto (nombre de grupo, de ejercicio, incremento…). Funciona igual en web y celular. */
export function PromptSheet({
  visible,
  title,
  label,
  placeholder,
  initialValue = '',
  confirmLabel = 'Guardar',
  keyboardType = 'default',
  onClose,
  onSubmit,
}: Props) {
  const [value, setValue] = useState(initialValue);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) setValue(initialValue);
  }, [visible, initialValue]);

  const submit = async () => {
    setSaving(true);
    try {
      await onSubmit(value);
      onClose();
    } catch (e) {
      showError(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={title}
      footer={<Button title={confirmLabel} onPress={submit} loading={saving} />}>
      <TextField
        label={label}
        placeholder={placeholder}
        value={value}
        onChangeText={setValue}
        autoFocus
        keyboardType={keyboardType}
        onSubmitEditing={submit}
        returnKeyType="done"
      />
    </Sheet>
  );
}
