import { Tabs } from 'expo-router/js-tabs'

import { AppTabBar } from '@/components/navigation/AppTabBar'

/** The four primary destinations. Apps holds its own stack (Rankings and the other features); Notifications opens on the root stack, outside this bar. */
export default function TabLayout() {
  return (
    <Tabs tabBar={(props) => <AppTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="productivity" options={{ title: 'Productivity' }} />
      <Tabs.Screen name="apps" options={{ title: 'Apps' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  )
}
