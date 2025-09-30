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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { tabTitles } from '@/app/(tabs)/_layout';
import { useAuthenticatedUser, useUser } from '@/hooks/useTimeEntry';
import { User } from '@/models/User';

export interface HeaderProps {
  isVisible: boolean;
  onClose: () => void;
  onOpen: () => void;
}

const Header: React.FC<HeaderProps> = ({ isVisible, onClose, onOpen }) => {
  const router = useRouter();
  const pathname = usePathname();
  
  // Fetches user data from AsyncStorage with caching
  const { data: authenticatedUser, isLoading: authLoading, error: authError } = useAuthenticatedUser();
  const userId = (authenticatedUser as User | null)?.id || null;
  
  // Fetches extended user profile data including max_hours
  const { data: userProfile, isLoading: userLoading } = useUser(userId);
  
  const headerTitle = tabTitles[pathname] || 'Food Forward TimeManager⌚';
  
  // Hide header on auth screens or when no user
  const isAuthScreen = pathname.startsWith('/(auth)');
  if (isAuthScreen) {
    return null;
  }

  // Show loading indicator while checking user state
  if (authLoading || userLoading) {
    return (
      <SafeAreaView style={[
        styles.safeArea, 
        (authenticatedUser as User | null)?.role === 'admin' ? styles.adminSafeArea : styles.userSafeArea
      ]}>
        <View style={styles.headerContainer}>
          <ActivityIndicator color="#ffffff" />
        </View>
      </SafeAreaView>
    );
  }

  // If no user or auth error, hide header
  if (!authenticatedUser || authError) {
    return null;
  }

  // Handle profile navigation based on user role
  const handleProfileNavigation = () => {
    const user = authenticatedUser as User;
    if (user?.role === 'admin') {
      router.push('/(admin)/user');
    } else {
      router.push('/user');
    }
  };

  // Handle user logout
  const handleLogoutPress = async () => {
    try {
      // Clear AsyncStorage data
      await AsyncStorage.multiRemove(['user_data', 'user_role']);
      router.replace('/');
      onClose();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Use userProfile data for profile picture, fallback to default
  const defaultProfileIcon = { uri: 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png' };
  const profilePicture = userProfile?.profilePic ? { uri: userProfile.profilePic } : defaultProfileIcon;
  const isAdmin = (authenticatedUser as User)?.role === 'admin';

  return (
    <>
      <SafeAreaView style={[styles.safeArea, isAdmin ? styles.adminSafeArea : styles.userSafeArea]}>
        <View style={styles.headerContainer}>
          <TouchableOpacity onPress={onOpen} style={styles.menuButton}>
            <Ionicons name="menu" size={24} color="#fff" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>
            {headerTitle}
          </Text>
        </View>
      </SafeAreaView>

      <Modal
        visible={isVisible}
        transparent
        animationType="slide"
        onRequestClose={onClose}
      >
        <Pressable style={styles.modalOverlay} onPress={onClose}>
          <Pressable style={styles.modalContent} onPress={e => e.stopPropagation()}>
            <View style={styles.menuHeader}>
              <Text style={styles.modalTitle}>Menu</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color="#1f2937" />
              </TouchableOpacity>
            </View>

            <View style={styles.menuItemsContainer}>
              {isAdmin ? (
                <AdminHeaderView onClose={onClose} />
              ) : (
                <EmployeeHeaderView onClose={onClose} />
              )}

              <TouchableOpacity onPress={() => { handleProfileNavigation(); onClose(); }}>
                <Text style={styles.menuItem}>User Profile</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleLogoutPress} style={styles.logoutButton}>
                <Text style={styles.logoutText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
};

// Admin menu items component
const AdminHeaderView = ({ onClose }: { onClose: () => void }) => {
  const router = useRouter();
  return (
    <>
      <TouchableOpacity onPress={() => { router.push('/(admin)/manager'); onClose(); }}>
        <Text style={styles.menuItem}>Home Screen</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { router.push('/(admin)/pending'); onClose(); }}>
        <Text style={styles.menuItem}>Approve Shifts</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { router.push('/(admin)/tasks'); onClose(); }}>
        <Text style={styles.menuItem}>Manage Tasks</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { router.push('/(admin)/listemployee'); onClose(); }}>
        <Text style={styles.menuItem}>Manage Employees</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { router.push('/(admin)/dashboard'); onClose(); }}>
        <Text style={styles.menuItem}>Admin Reports</Text>
      </TouchableOpacity>
    </>
  );
};

// Employee menu items component  
const EmployeeHeaderView = ({ onClose }: { onClose: () => void }) => {
  const router = useRouter();
  return (
    <>
      <TouchableOpacity onPress={() => { router.push('/home'); onClose(); }}>
        <Text style={styles.menuItem}>Home</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { router.push('/userReports'); onClose(); }}>
        <Text style={styles.menuItem}>My Reports</Text>
      </TouchableOpacity>
    </>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  adminSafeArea: {
    backgroundColor: '#1a1a1a', // Dark theme for admin
  },
  userSafeArea: {
    backgroundColor: '#2563eb', // Light blue for users
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 64,
  },
  menuButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
  },
  profileButton: {
    padding: 8,
  },
  profileImageContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-start',
  },
  modalContent: {
    width: '60%',
    maxWidth: 280,
    height: '100%',
    backgroundColor: 'white',
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
    ...Platform.select({
      web: {
        boxShadow: '2px 0 4px rgba(0,0,0,0.1)',
      },
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 2, height: 0 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  menuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  menuItemsContainer: {
    flex: 1,
    paddingVertical: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  menuItem: {
    fontSize: 15,
    color: '#1f2937',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  logoutButton: {
    marginTop: 'auto',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  logoutText: {
    fontSize: 15,
    color: '#ef4444',
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 4,
  },
});

export default Header;
