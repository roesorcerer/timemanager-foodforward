import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

import { HapticTab } from '@/components/HapticTab';
import TabBarBackground from '@/components/ui/TabBarBackground';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import '../../global.css'
import Header from '../../components/Header'


export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: true,
        headerLeft: () => <Header />,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: {
            // Use a transparent background on iOS to show the blur effect
            position: 'absolute',
          },
          default: {},
        }),
      }}>


        {/** 
      <Tabs.Screen //Login Screen Via Firebase
        name="login"
        options={({
          title: 'Login',
        } 
        )}
      />*/}
       
      <Tabs.Screen //Welcome to the Appplication Screen Either Login or Create New Account
        name="index"
        options={({
          title: 'Welcome',
          
        })}
      />
      {/** 
        <Tabs.Screen //User HomeScreen 
        name="home"
        options={({
          title: 'Home',
         
        })}
      />*/}
      {/** 
              <Tabs.Screen //User HomeScreen 
        name="user"
        options={({
          title: 'User',
          
        })}
      />*/}
    
    </Tabs>

    
  );
}
