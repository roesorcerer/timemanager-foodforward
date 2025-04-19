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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { auth } from '../../config/firebase';
import { useUserInfo } from '@/hooks/useUserInfo';
import { API_URL } from '@/config/env';

// ① Define the exact union of modal keys:
type ModalKey = 'limit' | 'name' | 'manual' | 'support'

// ② Declare your settings array with that key type:
const settings: { title: string; key: ModalKey }[] = [
  { title: 'Change Weekly Hour Limit', key: 'limit' },
  { title: 'Edit Display Name',       key: 'name'  },
  { title: 'Request Manual Time Entry',key: 'manual'},
  { title: 'Contact Support',         key: 'support' },
]

const UserProfile = () => {
  const router = useRouter();
  const userId = auth.currentUser?.uid;

  // Don’t even try to fetch until we have a userId
  const { userInfo, loading, error } = useUserInfo(userId)

  // Local form state
  const [displayName, setDisplayName] = useState<string>('');
  const [weeklyLimit, setWeeklyLimit] = useState<string>('');
  const [activeModal, setActiveModal] = useState<ModalKey | null>(null);


  // Once we actually get userInfo, seed our inputs
  useEffect(() => {
    if (userInfo?.name) {
      setDisplayName(userInfo.name);
      setWeeklyLimit(String(userInfo.weeklyLimit));
    }
  }, [userInfo]);



  // Show spinner until we have fetched (or userId not ready)
  if (!userId || loading) {
    return (
      <ActivityIndicator
        style={styles.loader}
        size="large"
        color="#3b82f6"
      />
    );
  }

  // Show error if fetch failed or no info
  if (error || !userInfo) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text className="text-red-500">Failed to load profile.</Text>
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

  return (
    <View className="flex-1 bg-[#f5f9ff] px-4 pt-10">
      {/* Header */}
      <View className="flex-row items-center mb-4">
        <Text className="text-xl font-bold ml-4">Profile Settings</Text>
      </View>

      {/* Profile */}
      <View className="items-center mb-6">
        <Text className="text-gray-800 text-lg">{userInfo.name}</Text>
        {userInfo.profilePic && (
          <Image
            source={{ uri: userInfo.profilePic }}
            className="w-24 h-24 rounded-full mt-2"
          />
        )}
        <Text className="text-gray-600 text-sm mt-2">{userInfo.email}</Text>
        <Text className="text-gray-500 italic text-xs">{userInfo.role}</Text>
      </View>

      {/* Settings List */}
      <View className="bg-white rounded-xl shadow-sm">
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
          onPress={() => router.back()}
          className="w-10 h-10 bg-gray-700 rounded-full items-center justify-center"
        >
          <Ionicons name="arrow-back" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Edit Name Modal */}
      {activeModal === 'name' && (
        <Modal
          visible
          transparent
          animationType="slide"
          onRequestClose={() => setActiveModal(null)}
        >
          <Pressable
            className="flex-1 bg-black/30 justify-center items-center"
            onPress={() => setActiveModal(null)}
          >
            <View className="w-4/5 bg-white rounded-xl p-6">
              <Text className="text-lg font-semibold mb-4">
                Edit Display Name
              </Text>
              <TextInput
                className="border p-2 mb-4 rounded"
                placeholder="Enter new name"
                value={displayName}
                onChangeText={setDisplayName}
              />
              <TouchableOpacity
                onPress={handleSaveName}
                className="bg-blue-600 px-4 py-2 rounded-md self-end"
              >
                <Text className="text-white font-medium">Save</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Modal>
      )}

      {/* Set Limit Modal */}
      {activeModal === 'limit' && (
        <Modal
          visible
          transparent
          animationType="slide"
          onRequestClose={() => setActiveModal(null)}
        >
          <Pressable
            className="flex-1 bg-black/30 justify-center items-center"
            onPress={() => setActiveModal(null)}
          >
            <View className="w-4/5 bg-white rounded-xl p-6">
              <Text className="text-lg font-semibold mb-4">
                Set Weekly Hour Limit
              </Text>
              <TextInput
                className="border p-2 mb-4 rounded"
                placeholder="Hours (e.g. 10)"
                keyboardType="numeric"
                value={weeklyLimit}
                onChangeText={setWeeklyLimit}
              />
              <TouchableOpacity
                onPress={() => {
                  Alert.alert('Saved', `Weekly limit set to ${weeklyLimit}h`);
                  setActiveModal(null);
                }}
                className="bg-blue-600 px-4 py-2 rounded-md self-end"
              >
                <Text className="text-white font-medium">Save</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Modal>
      )}

      {/* Manual & Support */}
      {['manual', 'support'].includes(activeModal ?? '') && (
        <Modal
          visible
          transparent
          animationType="slide"
          onRequestClose={() => setActiveModal(null)}
        >
          <Pressable
            className="flex-1 bg-black/30 justify-center items-center"
            onPress={() => setActiveModal(null)}
          >
            <View className="w-4/5 bg-white rounded-xl p-6">
              <Text className="text-lg font-semibold mb-4">
                {activeModal === 'manual'
                  ? 'Request Manual Entry'
                  : 'Contact Support'}
              </Text>
              <Text className="text-sm text-gray-600 mb-6">
                {activeModal === 'manual'
                  ? 'Submit a correction if you forgot to clock in/out.'
                  : 'Reach out to the administrator if you need help.'}
              </Text>
              <TouchableOpacity
                onPress={() => setActiveModal(null)}
                className="bg-blue-600 px-4 py-2 rounded-md self-end"
              >
                <Text className="text-white font-medium">Close</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  loader: { flex: 1, justifyContent: 'center' },
});

export default UserProfile;
