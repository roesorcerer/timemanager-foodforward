import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export const tabTitles: Record<string, string> = {
  '/home': 'Clock In',
  '/userReports': 'Reports',
  '/timeEntries' : 'Time Cards',
};

export default function AppLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>

      <Tabs.Screen 
        name = "home"
        options = {{
          title: 'Clock In',
          tabBarIcon: ({color, size}) => <Ionicons  name= "time" color = {color} size = {size} />
        }}
      />
      <Tabs.Screen 
        name = "timeEntries"
        options = {{
          title: 'Time Entries',
          tabBarIcon: ({color, size}) => <Ionicons  name= "reorder-four" color = {color} size = {size} />
        }}
      />
      <Tabs.Screen 
        name = "userReports"
        options = {{
          title: 'Reports',
          tabBarIcon: ({color, size}) => <Ionicons  name= "stats-chart" color = {color} size = {size} />
        }}
      />

    </Tabs>
  );
}
