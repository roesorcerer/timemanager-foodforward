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
import { useUserInfo } from '../../hooks/useUserInfo';
import { API_URL } from '../../config/env';
import Screen from '../../components/Screen';
import { useHeaderUser } from '../../context/HeaderUserContext';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ModalKey = 'limit' | 'name' | 'profilePic' | 'support';

const settings: { title: string; key: ModalKey }[] = [
  { title: 'Change Weekly Hour Limit', key: 'limit' },
  { title: 'Edit Display Name',       key: 'name'  },
  { title: 'Update Profile Picture',  key: 'profilePic' },
  { title: 'Contact Support',         key: 'support' },
];

const UserProfile = () => {
  const router = useRouter();
  const { user, refreshUser } = useHeaderUser();
  const userId = user?.id;
  const { userInfo, loading, error, updateUserName, refreshUserInfo } = useUserInfo(userId);
  const [activeModal, setActiveModal] = useState<ModalKey | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [maxHours, setMaxHours] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [supportMessage, setSupportMessage] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  useEffect(() => {
    if (userInfo) {
      setDisplayName(String(userInfo.name));
      setMaxHours(String(userInfo.max_hours || 40));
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
    const success = await updateUserName(displayName);
    if (success) {
      setActiveModal(null);
    }
  };

  const handleLogout = async () => {
    try {
      console.log("Starting logout process...");
      // Clear any stored user data
      await AsyncStorage.removeItem('user_data');
      await AsyncStorage.removeItem('user_role');
      // Force refresh user context
      await refreshUser();
      router.replace('/(auth)');
    } catch (error) {
      console.error('Error during logout:', error);
      Alert.alert('Error', 'Failed to sign out. Please try again.');
    }
  };

  const handleSaveMaxHours = async () => {
    try {
      const hours = parseInt(maxHours);
      if (isNaN(hours) || hours <= 0) {
        Alert.alert('Error', 'Please enter a valid number of hours');
        return;
      }

      const res = await fetch(`${API_URL}/api/users/${userId}/max-hours`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ max_hours: hours }),
      });

      if (!res.ok) throw new Error();
      Alert.alert('Success', 'Weekly hour limit updated successfully');
      setActiveModal(null);
    } catch (error) {
      Alert.alert('Error', 'Failed to update weekly hour limit');
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Please grant permission to access your photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      setSelectedImage(result.assets[0].uri);
    }
  };

  const handleSaveProfilePic = async () => {
    if (!selectedImage) {
      Alert.alert('Error', 'Please select an image');
      return;
    }

    try {
      // Convert image to base64
      const response = await fetch(selectedImage);
      const blob = await response.blob();
      const reader = new FileReader();
      
      reader.onload = async () => {
        const base64data = reader.result as string;
        
        // Update the user's profile picture in the database
        const res = await fetch(`${API_URL}/api/users/${userId}/profile-pic`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profilePic: base64data }),
        });

        if (!res.ok) {
          throw new Error('Failed to update profile picture');
        }

        // Refresh both the header and user profile data
        await Promise.all([
          refreshUser(),
          refreshUserInfo()
        ]);
        
        setSelectedImage(null);
        setActiveModal(null);
        Alert.alert('Success', 'Profile picture updated successfully');
      };

      reader.readAsDataURL(blob);
    } catch (error) {
      console.error('Error updating profile picture:', error);
      Alert.alert('Error', 'Failed to update profile picture');
    }
  };

  const handleSendSupportEmail = async () => {
    if (!supportMessage.trim()) {
      Alert.alert('Error', 'Please enter a message');
      return;
    }

    try {
      // In a real app, you would send this to your backend
      // For now, we'll just show a success message
      setShowConfirmation(true);
    } catch (error) {
      console.error('Error sending support email:', error);
      Alert.alert('Error', 'Failed to send support message');
    }
  };

  return (
    <Screen style={styles.container}>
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
        
        <TouchableOpacity 
          onPress={handleLogout}
          style={[styles.settingRow, styles.logoutRow]}
        >
          <Text style={styles.logoutText}>Log Out</Text>
          <Ionicons name="log-out-outline" size={22} color="#e53935" />
        </TouchableOpacity>
      </View>

      {activeModal === 'name' && (
        <Modal
          visible
          transparent
          animationType="slide"
          onRequestClose={() => setActiveModal(null)}
        >
          <Pressable 
            style={styles.modalOverlay} 
            onPress={(e) => {
              if (e.target === e.currentTarget) {
                setActiveModal(null);
              }
            }}
          >
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Edit Display Name</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter your name"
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

      {activeModal === 'limit' && (
        <Modal
          visible
          transparent
          animationType="slide"
          onRequestClose={() => setActiveModal(null)}
        >
          <Pressable 
            style={styles.modalOverlay} 
            onPress={(e) => {
              if (e.target === e.currentTarget) {
                setActiveModal(null);
              }
            }}
          >
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Change Weekly Hour Limit</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter max hours per week"
                value={maxHours}
                onChangeText={setMaxHours}
                keyboardType="numeric"
              />
              <TouchableOpacity
                onPress={handleSaveMaxHours}
                style={styles.modalButton}
              >
                <Text style={styles.modalButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Modal>
      )}

      {activeModal === 'profilePic' && (
        <Modal
          visible
          transparent
          animationType="slide"
          onRequestClose={() => setActiveModal(null)}
        >
          <Pressable 
            style={styles.modalOverlay} 
            onPress={(e) => {
              if (e.target === e.currentTarget) {
                setActiveModal(null);
              }
            }}
          >
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Update Profile Picture</Text>
              <TouchableOpacity
                style={styles.imagePickerButton}
                onPress={pickImage}
              >
                {selectedImage ? (
                  <Image 
                    source={{ uri: selectedImage }} 
                    style={styles.selectedImage}
                  />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Ionicons name="image-outline" size={50} color="#666" />
                    <Text style={styles.imagePlaceholderText}>Select Image</Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSaveProfilePic}
                style={styles.modalButton}
              >
                <Text style={styles.modalButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Modal>
      )}

      {activeModal === 'support' && (
        <Modal
          visible
          transparent
          animationType="slide"
          onRequestClose={() => setActiveModal(null)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {!showConfirmation ? (
                <>
                  <Text style={styles.modalTitle}>Contact Support</Text>
                  
                  <Text style={styles.modalText}>
                    Please describe your issue or question below. Our support team will get back to you as soon as possible.
                  </Text>

                  <TextInput
                    style={styles.supportInput}
                    multiline
                    numberOfLines={4}
                    placeholder="Enter your message here..."
                    value={supportMessage}
                    onChangeText={setSupportMessage}
                  />

                  <View style={styles.modalButtons}>
                    <TouchableOpacity
                      style={[styles.modalButton, styles.cancelButton]}
                      onPress={() => {
                        setSupportMessage('');
                        setActiveModal(null);
                      }}
                    >
                      <Text style={styles.modalButtonText}>Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.modalButton, styles.submitButton]}
                      onPress={handleSendSupportEmail}
                    >
                      <Text style={styles.modalButtonText}>Send</Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <>
                  <Text style={styles.modalTitle}>Message Sent!</Text>
                  
                  <Text style={styles.modalText}>
                    Thank you for contacting support. Your message has been sent to support@foodforward.com and our team will get back to you as soon as possible.
                  </Text>

                  <View style={styles.modalButtons}>
                    <TouchableOpacity
                      style={[styles.modalButton, styles.submitButton]}
                      onPress={() => {
                        setSupportMessage('');
                        setShowConfirmation(false);
                        setActiveModal(null);
                      }}
                    >
                      <Text style={styles.modalButtonText}>Close</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>
          </View>
        </Modal>
      )}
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
  modalSubtitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  settingContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imagePickerButton: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#f0f0f0',
    marginBottom: 20,
    overflow: 'hidden',
  },
  selectedImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderText: {
    marginTop: 10,
    color: '#666',
    fontSize: 16,
  },
  supportInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginVertical: 16,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  modalText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#ccc',
  },
  submitButton: {
    backgroundColor: '#3b82f6',
  },
});

export default UserProfile;