import React from 'react';
import { View } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import EntriesScreen from './EntriesScreen';
import Screen2 from './Screen2';
import Screen3 from './Screen3';
import { timeCardsStyles } from '@/styles/timeCardsStyles';

const Tab = createMaterialTopTabNavigator();

// Main TimeCards screen with material top tab navigation
// Contains three tabs: Entries (main functionality), Screen2, Screen3 (placeholders)
// Used by: Navigation stack to display time entry management interface
const TimeCardsScreen = () => {
  return (
    <View style={timeCardsStyles.container}>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: '#16a34a',
          tabBarInactiveTintColor: '#6b7280',
          tabBarIndicatorStyle: { backgroundColor: '#16a34a' },
          tabBarLabelStyle: { fontSize: 16, fontWeight: '600' },
          tabBarStyle: { backgroundColor: '#ffffff' },
        }}
      >
        <Tab.Screen 
          name="Entries" 
          component={EntriesScreen}
          options={{ tabBarLabel: 'Entries' }}
        />
        <Tab.Screen 
          name="Screen2" 
          component={Screen2}
          options={{ tabBarLabel: 'Screen2' }}
        />
        <Tab.Screen 
          name="Screen3" 
          component={Screen3}
          options={{ tabBarLabel: 'Screen3' }}
        />
      </Tab.Navigator>
    </View>
  );
};

export default TimeCardsScreen;
