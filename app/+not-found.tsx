import { router, Stack } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Ups' }} />
      <Screen>
        <EmptyState
          icon="info"
          title="Esta pantalla no existe"
          action={<Button title="Ir a Hoy" onPress={() => router.replace('/')} />}
        />
      </Screen>
    </>
  );
}
