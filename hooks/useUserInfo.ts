import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { API_URL } from '../config/env';
import { User } from '../models/Users';

export const useUserInfo = (userId: string | undefined) => {
  const [userInfo, setUserInfo] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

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
      const res = await fetch(`${API_URL}/api/users/${userId}/name`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName }),
      });

      if (!res.ok) throw new Error('Failed to update name');
      
      // Update local state
      setUserInfo(prev => prev ? { ...prev, name: newName } : null);
      Alert.alert('Success', 'Name updated successfully');
      return true;
    } catch (error) {
      console.error('Name update failed:', error);
      Alert.alert('Error', 'Failed to update name');
      return false;
    }
  };

  const fetchUserInfo = async () => {
    if (!userId) {
      setUserInfo(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/api/users/${userId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch user info');
      }

      const data = await response.json();
      setUserInfo(data);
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
