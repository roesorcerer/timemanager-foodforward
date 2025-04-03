import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Image,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import woman from '../assets/images/woman.png';

type HeaderProps = {
  userName?: string;
  profilePicUrl?: string;
};

export default function CustomHeaderLeft({ userName, profilePicUrl }: HeaderProps) {
  const router = useRouter();
  const [menuVisible, setMenuVisible] = useState(false);
  
  const toggleMenu = () => {
    setMenuVisible(!menuVisible);
  };

  return (
    <>
      {/* HEADER BAR */}
      <View className="flex-row items-center justify-between bg-blue-600 px-4 h-16">
        
        {/* LEFT: Menu Button */}
        <TouchableOpacity onPress={toggleMenu} className="p-2">
          <Ionicons name="menu" size={24} color="#fff" />
        </TouchableOpacity>

        {/* CENTER: "Welcome {userName}" */}
        <Text className="flex-1 text-center text-white font-bold text-lg">
          Welcome {userName ?? 'User'}
        </Text>
        <TouchableOpacity className="p-2">
        <View className="w-8 h-8 rounded-full overflow-hidden bg-white">
        {/* RIGHT: Profile Picture */}        
          <Image
            source={profilePicUrl ? { uri: profilePicUrl } : woman}
            style={{ width: '100%', height: '100%' }}
            resizeMode="contain"
          />
          </View>
        </TouchableOpacity>
        </View>
      

      {/* MODAL MENU */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setMenuVisible(false)}
      >
        {/* 
          Outer pressable covers the entire screen.
          If the user taps outside the menu, close it.
        */}
        <Pressable
          className="flex-1 bg-black/30 justify-start"
          onPress={() => setMenuVisible(false)}
        >
          {/* 
            Inner pressable = actual menu content.
            onPress={() => {}} keeps tap events inside
            from closing the menu.
          */}
          <Pressable
            onPress={() => {}}
            className="w-4/5 bg-white p-4 mt-12 ml-4 rounded-lg"
          >
            <Text className="text-xl font-bold mb-3">Navigation</Text>
            
            <TouchableOpacity
              onPress={() => {
                router.push('/(tabs)/home');
                setMenuVisible(false);
              }}
              className="py-2"
            >
              <Text className="text-base text-gray-800">Home Screen</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                router.push('/(tabs)/clockin');
                setMenuVisible(false);
              }}
              className="py-2"
            >
              <Text className="text-base text-gray-800">Clock In</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                router.push('/(tabs)/user');
                setMenuVisible(false);
              }}
              className="py-2"
            >
              <Text className="text-base text-gray-800">User Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setMenuVisible(false)}
              className="mt-4 self-end"
            >
              <Text className="text-sm text-blue-600">Close</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
      
    </>
  );
}