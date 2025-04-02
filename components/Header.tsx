import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function CustomHeaderLeft() {
  const router = useRouter();
  const [menuVisible, setMenuVisible] = useState(false);

  return (
    <>
      {/* Header left button */}
      <TouchableOpacity 
        onPress={() => setMenuVisible(true)} 
        className="p-2"
      >
        <Ionicons name="arrow-back" size={24} color="#fff" />
      </TouchableOpacity>

      {/* Modal for navigation menu */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setMenuVisible(false)}
      >
        <View className="flex-1 bg-transparent justify-start">
          <View className="w-4/5 bg-white p-4 mt-12 ml-4 rounded-lg">
            <Text className="text-xl font-bold mb-3">Navigation</Text>
            <TouchableOpacity
              onPress={() => { router.push('/(tabs)/home'); setMenuVisible(false); }}
              className="py-2"
            >
              <Text className="text-base text-gray-800">Home Screen</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => { router.push('/(tabs)/clockin'); setMenuVisible(false); }}
              className="py-2"
            >
              <Text className="text-base text-gray-800">Clock In</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => { router.push('/(tabs)/user'); setMenuVisible(false); }}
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
          </View>
        </View>
      </Modal>
    </>
  );
}