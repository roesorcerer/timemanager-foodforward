import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Image, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

type UserData = {
  name: string;
  profilePic: string;
};

export default function UserScreen() {
  const [user, setUser] = useState<UserData | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetch('http://localhost:3000/users/1') 
      .then(res => res.json())
      .then(data => setUser(data))
      .catch(err => console.error('User fetch error:', err));
  }, []);

  const settings = [
    'Language Preferences',
    'Manage Notifications',
    'General Settings',
    'Get Support',
  ];

  return (
    <View className="flex-1 bg-[#f5f9ff] px-4 pt-10">
      {/* Header */}
      <View className="flex-row items-center mb-4">
        <Text className="text-xl font-bold ml-4">Employee Settings</Text>
      </View>

      {/* User Info */}
      {user && (
        <View className="items-center mb-6">
          <Text className="text-gray-800 text-lg">{user.name}</Text>
          <Image
            source={{ uri: user.profilePic }}
            className="w-24 h-24 rounded-full mt-2"
            resizeMode="cover"
          />
        </View>
      )}

      {/* Settings List */}
      <View className="bg-[#fffbe6] rounded-xl shadow-sm">
        {settings.map((item, index) => (
          <TouchableOpacity
            key={index}
            className="flex-row justify-between items-center px-4 py-4 border-b border-gray-200"
          >
            <Text className="text-base font-medium text-gray-800">{item}</Text>
            <Ionicons name="chevron-forward" size={20} color="#333" />
          </TouchableOpacity>
        ))}
      </View>

      {/* Back Button */}
      <View className="absolute bottom-6 left-4">
        <TouchableOpacity
          className="w-10 h-10 bg-gray-700 rounded-full items-center justify-center"
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
