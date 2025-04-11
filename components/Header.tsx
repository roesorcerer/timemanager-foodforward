import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Image,
  Pressable,
  Platform,
  StatusBar,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { auth } from '../config/firebase';
import { FirestoreDatabase } from '../database/firebaseDatabase';
import woman from '../assets/images/woman.png';

type UserData = {
  name: string;
  profilePic: string;
};

export default function CustomHeaderLeft() {
  const router = useRouter();
  const [menuVisible, setMenuVisible] = useState(false);
  const [user, setUser] = useState<UserData | null>(null);

  const toggleMenu = () => setMenuVisible(prev => !prev);

  // Fetch user data using FirestoreDatabase on mount:
  useEffect(() => {
    async function fetchUserData() {
      // If using Firebase Auth, obtain the current user's UID:
      const currentUser = auth.currentUser;
      if (!currentUser) {
        console.error('No user logged in');
        return;
      }
      
      const uid = currentUser.uid;
      const firebaseDb = new FirestoreDatabase();
      const userData = await firebaseDb.getItem('users', uid);
      if (userData) {
        // Optionally, transform or type-cast the response:
        setUser({
          name: userData.name,
          profilePic: userData.profilePic,
        });
      }
    }
    fetchUserData();
  }, []);

  return (
    <>
      {/* HEADER BAR */}
      <SafeAreaView
        style={{
          backgroundColor: '#2563eb',
          paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
        }}
      >
        <View className="flex-row items-center justify-between px-4 h-16">
          {/* LEFT: Menu Button */}
          <TouchableOpacity onPress={toggleMenu} className="p-2">
            <Ionicons name="menu" size={24} color="#fff" />
          </TouchableOpacity>

          {/* CENTER: Welcome Message */}
          <Text className="flex-1 text-center text-white font-bold text-lg">
            Welcome {user?.name?.split(' ')[0] || 'User'}
          </Text>

          {/* RIGHT: Profile Picture (tap to go to profile) */}
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/user')}
            className="p-2"
          >
            <View className="w-8 h-8 rounded-full overflow-hidden bg-white">
              <Image
                source={user?.profilePic ? { uri: user.profilePic } : woman}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
            </View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      {/* MODAL MENU */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setMenuVisible(false)}
      >
        <Pressable
          className="flex-1 bg-black/30 justify-start"
          onPress={() => setMenuVisible(false)}
        >
          <Pressable className="w-4/5 bg-white p-4 mt-12 ml-4 rounded-lg">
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
                router.push('/');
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
