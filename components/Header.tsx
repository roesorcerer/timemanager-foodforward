// components/Header.tsx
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
import woman from '../assets/images/woman.png';
import { User } from '../models/Users';
import { API_URL } from '../config/env';

export interface HeaderProps {
  isVisible: boolean;
  onClose: () => void;
  onOpen: () => void;
}

const Header: React.FC<HeaderProps> = ({ isVisible, onClose, onOpen  }) => {

  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    async function fetchUserData() {
      const currentUser = auth.currentUser;
      if (!currentUser) return;

      const uid = currentUser.uid;
      try {
        const response = await fetch(`${API_URL}/users/${uid}`);
        if (!response.ok) throw new Error('Failed to fetch user');
        const userData = await response.json();
        setUser({
          name: userData.name,
          profilePic: userData.profilePic,
          role: userData.role,
        });
      } catch (error) {
        console.error('Error fetching user:', error);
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
        <View style={{ 
          flexDirection: 'row', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          paddingHorizontal: 16, 
          height: 64 
        }}>
          <TouchableOpacity onPress={onOpen} style={{ padding: 8 }}>
            <Ionicons name="menu" size={24} color="#fff" />
          </TouchableOpacity>

          <Text style={{ 
            flex: 1, 
            textAlign: 'center', 
            color: 'white', 
            fontWeight: 'bold', 
            fontSize: 18 
          }}>
            Welcome {user?.name?.split(' ')[0] || 'User'}
          </Text>

          <TouchableOpacity
            onPress={() => router.push('/(tabs)/user')}
            style={{ padding: 8 }}
          >
            <View style={{ 
              width: 32, 
              height: 32, 
              borderRadius: 16, 
              overflow: 'hidden', 
              backgroundColor: 'white' 
            }}>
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
        visible={isVisible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <Pressable
          style={{ 
            flex: 1, 
            backgroundColor: 'rgba(0,0,0,0.3)', 
            justifyContent: 'flex-start' 
          }}
          onPress={onClose}
        >
          <Pressable style={{ 
            width: '80%', 
            backgroundColor: 'white', 
            padding: 16, 
            marginTop: 48, 
            marginLeft: 16, 
            borderRadius: 12 
          }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 12 }}>Navigation</Text>

            <TouchableOpacity
              onPress={() => {
                router.push('/(tabs)/home');
                onClose();
              }}
              style={{ paddingVertical: 8 }}
            >
              <Text style={{ fontSize: 16, color: '#1f2937' }}>Home Screen</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                router.push('/');
                onClose();
              }}
              style={{ paddingVertical: 8 }}
            >
              <Text style={{ fontSize: 16, color: '#1f2937' }}>Reports</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                router.push('/(tabs)/user');
                onClose();
              }}
              style={{ paddingVertical: 8 }}
            >
              <Text style={{ fontSize: 16, color: '#1f2937' }}>User Profile</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={onClose} style={{ marginTop: 16, alignSelf: 'flex-end' }}>
              <Text style={{ fontSize: 14, color: '#3b82f6' }}>Close</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
};

export default Header;