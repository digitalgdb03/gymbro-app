import { Redirect, Tabs } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { TabIcon } from '@/components/navigation/TabIcon';
import { SETTING_KEYS } from '@/constants/settings';
import { TABS } from '@/constants/tabs';
import { useTheme } from '@/hooks/useTheme';
import { getSetting } from '@/services/settingsService';

export default function TabLayout() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);

  useEffect(() => {
    getSetting(db, SETTING_KEYS.onboardingDone).then((v) => setOnboardingDone(v === '1'));
  }, [db]);

  if (onboardingDone === null) return null;
  if (!onboardingDone) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: { backgroundColor: theme.surface, borderTopColor: theme.border },
        headerStyle: { backgroundColor: theme.surface },
        headerTintColor: theme.text,
        headerTitleStyle: { fontWeight: '700' },
      }}>
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color }) => <TabIcon name={tab.icon} color={color} />,
          }}
        />
      ))}
    </Tabs>
  );
}
