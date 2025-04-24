import React from 'react';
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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useHeaderUser } from '../context/HeaderUserContext';
import woman from '../assets/images/woman.png';

export interface HeaderProps {
  isVisible: boolean;
  onClose: () => void;
  onOpen: () => void;
}

const Header: React.FC<HeaderProps> = ({ isVisible, onClose, onOpen }) => {
  const router = useRouter();
  const { user, loading, refreshUser } = useHeaderUser();
  console.log('[Header] Rendered with user:', user, 'loading:', loading);

  // Add a retry mechanism if user is null but not loading
  React.useEffect(() => {
    if (!user && !loading) {
      console.log('[Header] No user data but not loading, attempting refresh');
      refreshUser();
    }
  }, [user, loading, refreshUser]);

  if (loading) {
    return (
      <SafeAreaView
        style={{
          backgroundColor: '#2563eb',
          paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
        }}
      >
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 16,
          height: 64
        }}>
          <ActivityIndicator color="white" />
        </View>
      </SafeAreaView>
    );
  }

  // Only return null if we're sure there's no user
  if (!user) {
    console.log('[Header] No user data available');
    return null;
  }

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

          <TouchableOpacity onPress={() => router.push('/(tabs)/user')} style={{ padding: 8 }}>
            <View style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              overflow: 'hidden',
              backgroundColor: 'white'
            }}>
              <Image
                source={user.profilePic ? { uri: user.profilePic } : woman}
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
          <Pressable style={{
            width: '80%',
            backgroundColor: 'white',
            padding: 16,
            marginTop: 48,
            marginLeft: 16,
            borderRadius: 12
          }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 12 }}>Menu</Text>

            {user.role === 'admin' ? (
              <AdminHeaderView onClose={onClose} />
            ) : (
              <EmployeeHeaderView onClose={onClose} />
            )}

            <TouchableOpacity onPress={() => { router.push('/(tabs)/user'); onClose(); }}>
              <Text style={{ fontSize: 16, color: '#1f2937', paddingVertical: 8 }}>
                User Profile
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
      <TouchableOpacity onPress={() => { router.push('/(tabs)/home'); onClose(); }}>
        <Text style={{ fontSize: 16, color: '#1f2937', paddingVertical: 8 }}>
          Home
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => { router.push('/(tabs)/userReports'); onClose(); }}>
        <Text style={{ fontSize: 16, color: '#1f2937', paddingVertical: 8 }}>
          My Reports
        </Text>
      </TouchableOpacity>

    </>
  );
};

export default Header;
