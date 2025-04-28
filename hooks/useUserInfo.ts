import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { API_URL } from '../config/env';
import { User } from '../models/Users';



export const useUserInfo = (userId: string | undefined) => {
    const [userInfo, setUserInfo] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
        setUserInfo(null);
        setLoading(false);
        return;
      }

    const fetchUserInfo = async () => {
      try {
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

    fetchUserInfo();
  }, [userId]);

  return { userInfo, loading, error };
};
