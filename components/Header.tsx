import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Image,
  Platform,
  StatusBar,
  Pressable,
  SafeAreaView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { useHeaderUser } from '../context/HeaderUserContext';
import { useUserInfo } from '../hooks/useUserInfo';
import { Colors } from '../constants/Theme';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface HeaderProps {
  isVisible: boolean;
  onClose: () => void;
  onOpen: () => void;
}

const Header: React.FC<HeaderProps> = ({ isVisible, onClose, onOpen }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: headerLoading, refreshUser } = useHeaderUser();
  const { userInfo, loading: userInfoLoading } = useUserInfo(user?.id || '');
  
  // Hide header on auth screens or when no user
  const isAuthScreen = pathname.startsWith('/(auth)');
  if (isAuthScreen) {
    return null;
  }

  // Show loading indicator while checking user state
  if (headerLoading || userInfoLoading) {
    return (
      <SafeAreaView style={{ backgroundColor: '#2563eb' }}>
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 16,
          height: 64
        }}>
          <ActivityIndicator color="#ffffff" />
        </View>
      </SafeAreaView>
    );
  }

  // If no user, hide header
  if (!user) {
    return null;
  }

  const handleProfileNavigation = () => {
    if (user?.role === 'admin') {
      router.push('/(admin)/user');
    } else {
      router.push('/user');
    }
  };

  const handleLogoutPress = async () => {
    try {
      // Clear any stored user data
      await AsyncStorage.multiRemove(['user_data', 'user_role']);
      // Force refresh user context
      await refreshUser();
      // Navigate to login
      router.replace('/');
      onClose();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Default profile icon when no image is available
  const defaultProfileIcon = { uri: 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png' };

  // Use userInfo.profilePic instead of user.profilePic
  const profilePicture = userInfo?.profilePic ? { uri: userInfo.profilePic } : defaultProfileIcon;

  return (
    <>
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
            Food Forward TimeManager⌚
          </Text>

          <TouchableOpacity onPress={handleProfileNavigation} style={{ padding: 8 }}>
            <View style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              overflow: 'hidden',
              backgroundColor: 'white'
            }}>
              <Image
                source={profilePicture}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
            </View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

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
          <Pressable 
            style={{
              width: '80%',
              backgroundColor: 'white',
              padding: 16,
              marginTop: 48,
              marginLeft: 16,
              borderRadius: 12,
              ...Platform.select({
                web: {
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                },
                ios: {
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                },
                android: {
                  elevation: 4
                }
              })
            }}
            onPress={e => e.stopPropagation()}
          >
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 12 }}>Menu</Text>

            {user?.role === 'admin' ? (
              <AdminHeaderView onClose={onClose} />
            ) : (
              <EmployeeHeaderView onClose={onClose} />
            )}

            <TouchableOpacity onPress={() => { handleProfileNavigation(); onClose(); }}>
              <Text style={{ fontSize: 16, color: '#1f2937', paddingVertical: 8 }}>
                User Profile
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleLogoutPress} style={{ marginTop: 16 }}>
              <Text style={{ fontSize: 16, color: '#ef4444', fontWeight: 'bold' }}>
                Logout
              </Text>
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

const AdminHeaderView = ({ onClose }: { onClose: () => void }) => {
  const router = useRouter();
  return (
    <>
      <TouchableOpacity onPress={() => { router.push('/(admin)/manager'); onClose(); }}>
        <Text style={{ fontSize: 16, color: '#1f2937', paddingVertical: 8 }}>
          Home Screen
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { router.push('/(admin)/pending'); onClose(); }}>
        <Text style={{ fontSize: 16, color: '#1f2937', paddingVertical: 8 }}>
          Approve Shifts
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { router.push('/(admin)/tasks'); onClose(); }}>
        <Text style={{ fontSize: 16, color: '#1f2937', paddingVertical: 8 }}>
          Manage Tasks
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { router.push('/(admin)/listemployee'); onClose(); }}>
        <Text style={{ fontSize: 16, color: '#1f2937', paddingVertical: 8 }}>
          Manage Employees
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { router.push('/(admin)/dashboard'); onClose(); }}>
        <Text style={{ fontSize: 16, color: '#1f2937', paddingVertical: 8 }}>
          Admin Reports
        </Text>
      </TouchableOpacity>
    </>
  );
};

const EmployeeHeaderView = ({ onClose }: { onClose: () => void }) => {
  const router = useRouter();
  return (
    <>
      <TouchableOpacity onPress={() => { router.push('/home'); onClose(); }}>
        <Text style={{ fontSize: 16, color: '#1f2937', paddingVertical: 8 }}>
          Home
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { router.push('/userReports'); onClose(); }}>
        <Text style={{ fontSize: 16, color: '#1f2937', paddingVertical: 8 }}>
          My Reports
        </Text>
      </TouchableOpacity>
    </>
  );
};

export default Header;