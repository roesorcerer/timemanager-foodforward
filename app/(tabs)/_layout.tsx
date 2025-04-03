import { Tabs } from 'expo-router';

import { Platform } from 'react-native';

import { HapticTab } from '@/components/HapticTab';
import TabBarBackground from '@/components/ui/TabBarBackground';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import '../../global.css'
import Header from '../../components/Header'
import React, { useEffect, useState } from 'react';


export default function TabLayout() {
  const colorScheme = useColorScheme();

  const [user, setUser] = useState({ name: 'User', profilePicUrl: '' });
  return (
    
    <Tabs
      screenOptions={{
       
        header: () => (
          <Header
            userName={user.name}
            profilePicUrl={user.profilePicUrl}
          />
        ),

       
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: { position: 'absolute' },
          default: {},
        }),
      }}
    >


       
      <Tabs.Screen //Login Screen Via Firebase
        name="login"
        options={({
          title: 'Login',
        } 
        )}
      />
       
      <Tabs.Screen //Welcome to the Appplication Screen Either Login or Create New Account
        name="index"
        options={({
            headerShown: false, // or some other header config

          
        })}
      />
     
        <Tabs.Screen //User HomeScreen 
        name="home"
        options={({
          title: 'Home',
         
        })}
      />
   
              <Tabs.Screen //User HomeScreen 
        name="user"
        options={({
          title: 'User',
          
        })}
      />
    
    </Tabs>

    
  );
}
