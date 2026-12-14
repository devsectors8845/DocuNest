// Dark neon tab bar. Auth guard: tabs never render without a signed-in user.
import { Redirect, Tabs } from 'expo-router';
import React from 'react';
import { useAuthStore } from '../../src/store';
import { CustomTabBar } from '../../src/components/TabBar';

export default function TabsLayout() {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Redirect href="/(auth)/login" />;
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="scan" />
      <Tabs.Screen name="ask" />
      <Tabs.Screen name="family" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
