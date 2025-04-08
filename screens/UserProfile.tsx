import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Modal,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

type UserData = {
  name: string;
  profilePic: string;
};

export default function UserScreen() {
  const [user, setUser] = useState<UserData | null>(null);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetch('http://10.41.25.237:3000/users/') 
      .then(res => res.json())
      .then(data => {
        if (data.users && data.users.length > 0) {
          setUser(data.users[0]); // ✅ Set the first user object
        }
      })
      .catch(err => console.error('User fetch error:', err));
  }, []);

  const settings = [
    { title: 'Change Weekly Hour Limit', key: 'limit' },
    { title: 'Edit Display Name', key: 'name' },
    { title: 'Request Manual Time Entry', key: 'manual' },
    { title: 'Contact Support', key: 'support' },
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
        {settings.map((item) => (
          <TouchableOpacity
            key={item.key}
            onPress={() => setActiveModal(item.key)}
            className="flex-row justify-between items-center px-4 py-4 border-b border-gray-200"
          >
            <Text className="text-base font-medium text-gray-800">
              {item.title}
            </Text>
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

      {/* Modals */}
      {settings.map((item) => (
        <Modal
          key={item.key}
          visible={activeModal === item.key}
          animationType="slide"
          transparent
          onRequestClose={() => setActiveModal(null)}
        >
          <Pressable
            className="flex-1 bg-black/30 justify-center items-center"
            onPress={() => setActiveModal(null)}
          >
            <View className="w-4/5 bg-white rounded-xl p-6">
              <Text className="text-lg font-semibold mb-4">
                {item.title}
              </Text>
              <Text className="text-sm text-gray-600 mb-6">
                {item.title === 'Change Weekly Hour Limit' && 'Adjust the number of hours you aim to work this week.'}
                {item.title === 'Edit Display Name' && 'Update the name shown on your dashboard.'}
                {item.title === 'Request Manual Time Entry' && 'If you missed clocking in or out, submit your correction here.'}
                {item.title === 'Contact Support' && 'Reach out to the admin team for help.'}
              </Text>
              <TouchableOpacity
                className="bg-blue-600 px-4 py-2 rounded-md self-end"
                onPress={() => setActiveModal(null)}
              >
                <Text className="text-white font-medium">Close</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Modal>
      ))}
    </View>
  );
}
