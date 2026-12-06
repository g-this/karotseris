import { Tabs } from 'expo-router';
import { TabBar } from '../../components/TabBar.tsx';
import { useTheme } from '../../theme.ts';

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      tabBar={(props: any) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: t.bg } }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="garage" />
      <Tabs.Screen name="documents" />
      <Tabs.Screen name="costs" />
    </Tabs>
  );
}
