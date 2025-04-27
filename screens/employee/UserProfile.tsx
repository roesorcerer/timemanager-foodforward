import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Modal,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { auth, logOut } from '../../config/firebase';
import { useUserInfo } from '@/hooks/useUserInfo';
import { API_URL } from '@/config/env';
import Screen from '@/components/Screen';

type ModalKey = 'limit' | 'name' | 'manual' | 'support';

const settings: { title: string; key: ModalKey }[] = [
  { title: 'Change Weekly Hour Limit', key: 'limit' },
  { title: 'Edit Display Name',       key: 'name'  },
  { title: 'Request Manual Time Entry',key: 'manual'},
  { title: 'Contact Support',         key: 'support' },
];

const UserProfile = () => {
  const router = useRouter();
  const userId = auth.currentUser?.uid;
  const { userInfo, loading, error } = useUserInfo(userId);
  const [displayName, setDisplayName] = useState('');
  const [weeklyLimit, setWeeklyLimit]   = useState('');
  const [activeModal, setActiveModal]   = useState<ModalKey | null>(null);

  useEffect(() => {
    if (userInfo) {
      setDisplayName(String(userInfo.name));
      setWeeklyLimit(String(userInfo.weeklyLimit));
    }
  }, [userInfo]);

  if (!userId || loading) {
    return   <ActivityIndicator
    style={styles.loader}
    size={48} 
    color="#3b82f6"
  />;
  }

  if (error || !userInfo) {
    return (
      <View style={styles.center}>
        <Text style={{ color: 'red' }}>Failed to load profile.</Text>
      </View>
    );
  }

  const handleSaveName = async () => {
    try {
      const res = await fetch(`${API_URL}/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...userInfo, name: displayName }),
      });
      if (!res.ok) throw new Error();
      Alert.alert('Success', 'Display name updated.');
      setActiveModal(null);
    } catch {
      Alert.alert('Error', 'Unable to update name.');
    }
  };

  const handleLogout = async () => {
    try {
      Alert.alert(
        "Confirm Logout",
        "Are you sure you want to log out?",
        [
          {
            text: "Cancel",
            style: "cancel"
          },
          {
            text: "Log Out",
            onPress: async () => {
              await logOut();
              router.replace('/');
            },
            style: "destructive"
          }
        ]
      );
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Error', 'Failed to log out. Please try again.');
    }
  };

  return (
    <Screen style={styles.container}>
      {/* Header card */}
      <View style={styles.headerCard}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Employee Settings</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.avatarSection}>
          <Text style={styles.name}>{userInfo.name}</Text>
          {userInfo.profilePic && (
            <Image
              source={{ uri: userInfo.profilePic }}
              style={styles.avatar}
              resizeMode="cover"
            />
          )}
        </View>
      </View>

      {/* Settings list */}
      <View style={styles.settingsCard}>
        {settings.map(item => (
          <TouchableOpacity
            key={item.key}
            onPress={() => setActiveModal(item.key)}
            style={styles.settingRow}
          >
            <Text style={styles.settingText}>{item.title}</Text>
            <Ionicons name="chevron-forward" size={20} color="#333" />
          </TouchableOpacity>
        ))}
        
        {/* Logout Button */}
        <TouchableOpacity 
          onPress={handleLogout}
          style={[styles.settingRow, styles.logoutRow]}
        >
          <Text style={styles.logoutText}>Log Out</Text>
          <Ionicons name="log-out-outline" size={22} color="#e53935" />
        </TouchableOpacity>
      </View>

      {/* Example: Edit Name Modal */}
      {activeModal === 'name' && (
        <Modal
          visible
          transparent
          animationType="slide"
          onRequestClose={() => setActiveModal(null)}
        >
          <Pressable style={styles.modalOverlay} onPress={() => setActiveModal(null)}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Edit Display Name</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter new name"
                value={displayName}
                onChangeText={setDisplayName}
              />
              <TouchableOpacity
                onPress={handleSaveName}
                style={styles.modalButton}
              >
                <Text style={styles.modalButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Modal>
      )}
      {/* …and similarly for other modals… */}
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#eef3f9',
    flex: 1,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCard: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuPill: {
    backgroundColor: '#1F4A72',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  menuText: {
    color: '#fff',
    fontSize: 16,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111',
  },
  placeholder: {
    width: 48, // approximate width of menuPill to keep title centered
  },
  avatarSection: {
    alignItems: 'center',
    marginTop: 16,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111',
    marginBottom: 12,
  },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: '#ddd',
  },
  settingsCard: {
    backgroundColor: '#FEFBEF',
    marginHorizontal: 16,
    marginTop: 40,
    borderRadius: 20,
    paddingVertical: 8,
    // subtle shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // elevation for Android
    elevation: 3,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  settingText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111',
  },
  logoutRow: {
    borderBottomWidth: 0,
    marginTop: 8,
    paddingTop: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e53935',
  },
  backButton: {
    position: 'absolute',
    bottom: 24,
    left: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#1F4A72',
    justifyContent: 'center',
    alignItems: 'center',
    // shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 16,
  },
  modalButton: {
    alignSelf: 'flex-end',
    backgroundColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
});

export default UserProfile;