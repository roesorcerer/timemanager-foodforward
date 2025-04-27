import React, { useState } from 'react';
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
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { useHeaderUser } from '../context/HeaderUserContext';
import woman from '../assets/images/woman.png';
import { auth } from '../config/firebase';

export interface HeaderProps {
  isVisible: boolean;
  onClose: () => void;
  onOpen: () => void;
}

const Header: React.FC<HeaderProps> = ({ isVisible, onClose, onOpen }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading, refreshUser } = useHeaderUser();
  const [menuOpen, setMenuOpen] = useState(false);
  
  // Debug logging for user data changes
  React.useEffect(() => {
    console.log('[Header] User data changed:', {
      hasUser: !!user,
      isRefreshing: loading,
      loading,
      timestamp: new Date().toISOString(),
      userRole: user?.role,
      pathname
    });
  }, [user, loading, pathname]);

  // Retry mechanism for user data
  React.useEffect(() => {
    if (!user && !loading) {
      console.log('[Header] No user data, attempting refresh');
      refreshUser();
    }
  }, [user, loading, refreshUser]);

  // Show loading state while loading
  if (loading) {
    console.log('[Header] Rendering loading state');
    return null;
  }

  // Only hide header on login screen or root path
  if (pathname === '/' || pathname === '/(auth)/login') {
    console.log('[Header] Hiding header for path:', pathname);
    return null;
  }

  console.log('[Header] Rendering header with user role:', user?.role);
  
  const handleProfilePress = () => {
    if (user) {
      router.push('/(tabs)/user');
    } else {
      router.push('/(tabs)/home');
    }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      router.replace('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => setMenuOpen(true)} style={styles.menuButton}>
        <Ionicons name="menu" size={40} color="#1f2937" />
      </TouchableOpacity>

      <TouchableOpacity onPress={handleProfilePress} style={styles.profileButton}>
        {user?.profilePic ? (
          <Image source={{ uri: user.profilePic }} style={styles.profilePic} />
        ) : (
          <Ionicons name="person-circle" size={40} color="#1f2937" />
        )}
      </TouchableOpacity>

      <Modal
        visible={menuOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setMenuOpen(false)}
      >
        <View style={styles.modal}>
          <View style={styles.menuContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Menu</Text>
              <TouchableOpacity onPress={() => setMenuOpen(false)}>
                <Ionicons name="close" size={40} color="#1f2937" />
              </TouchableOpacity>
            </View>

            {user?.role === 'admin' ? (
              <AdminHeaderView onClose={() => setMenuOpen(false)} />
            ) : (
              <EmployeeHeaderView onClose={() => setMenuOpen(false)} />
            )}

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const AdminHeaderView = ({ onClose }: { onClose: () => void }) => {
  const router = useRouter();

  return (
    <>
      <TouchableOpacity onPress={() => { router.push('/(admin)/dashboard'); onClose(); }}>
        <Text style={styles.menuItem}>Dashboard</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { router.push('/(admin)/tasks'); onClose(); }}>
        <Text style={styles.menuItem}>Manage Tasks</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { router.push('/(admin)/listemployee'); onClose(); }}>
        <Text style={styles.menuItem}>Manage Employees</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { router.push('/(admin)/dashboard'); onClose(); }}>
        <Text style={styles.menuItem}>Reports</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { router.push('/(admin)/dashboard'); onClose(); }}>
        <Text style={styles.menuItem}>Settings</Text>
      </TouchableOpacity>
    </>
  );
};

const EmployeeHeaderView = ({ onClose }: { onClose: () => void }) => {
  const router = useRouter();

  return (
    <>
      <TouchableOpacity onPress={() => { router.push('/(tabs)/home'); onClose(); }}>
        <Text style={styles.menuItem}>Home</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { router.push('/(tabs)/userReports'); onClose(); }}>
        <Text style={styles.menuItem}>My Reports</Text>
      </TouchableOpacity>
    </>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    height: 120,
    width: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  menuButton: {
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    minWidth: 50,
    minHeight: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuIcon: {
    width: 40,
    height: 40,
  },
  profileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#f5f5f5',
    minWidth: 50,
    minHeight: 50,
  },
  profilePic: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  modal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    paddingTop: 120,
  },
  menuContainer: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 16,
    marginHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  menuItem: {
    fontSize: 24,
    paddingVertical: 24,
    color: '#333',
    fontWeight: '500',
  },
  logoutButton: {
    marginTop: 24,
    paddingVertical: 24,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutText: {
    color: '#ff4444',
    fontSize: 24,
    fontWeight: '500',
  },
});

export default Header;
