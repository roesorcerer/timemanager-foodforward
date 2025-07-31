import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { User } from '../models/User';
import userService from '../services/userService';

export const useUserInfo = (userId: string | undefined) => {
  const [userInfo, setUserInfo] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Update the user's name using userService
  const updateUserName = async (newName: string) => {
    if (!userId) {
      Alert.alert('Error', 'User ID is required');
      return false;
    }

    if (!newName.trim()) {
      Alert.alert('Error', 'Please enter a valid name');
      return false;
    }

    try {
      const updatedUser = await userService.updateUserName(userId, newName);
      setUserInfo(updatedUser);
      Alert.alert('Success', 'Name updated successfully');
      return true;
    } catch (error) {
      console.error('Name update failed:', error);
      Alert.alert('Error', 'Failed to update name');
      return false;
    }
  };

  // Fetch user info using userService
  const fetchUserInfo = async () => {
    if (!userId) {
      setUserInfo(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const user = await userService.getUserById(userId);
      setUserInfo(user);
      setError(null);
    } catch (err: any) {
      console.error('User fetch failed:', err.message);
      setError(err.message);
      Alert.alert('Error', 'Unable to load user profile.');
    } finally {
      setLoading(false);
    }
  };

  const refreshUserInfo = async () => {
    await fetchUserInfo();
  };

  useEffect(() => {
    fetchUserInfo();
  }, [userId]);

  return { userInfo, loading, error, updateUserName, refreshUserInfo };
};
