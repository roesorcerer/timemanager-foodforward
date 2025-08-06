import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';
import { Colors } from '../../constants/Theme';
import { Ionicons } from '@expo/vector-icons';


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
        name = "userReports"
        options = {{
          title: 'Reports',
          tabBarIcon: ({color, size}) => <Ionicons  name= "stats-chart" color = {color} size = {size} />
        }}
      />

    </Tabs>
  );
}
