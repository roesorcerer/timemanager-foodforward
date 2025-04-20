import { useState } from 'react';
import { Alert } from 'react-native';
import { API_URL } from '../config/env';
import { User } from '../models/Users';

type RegisterInput = Omit<User, 'id'>;

export const useRegisterUser = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const registerUser = async (input: RegisterInput) => {
    setIsRegistering(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...input,
          id: Date.now().toString(), // Or use UUID in real apps
          profilePic: '', // default placeholder
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text);
      }

      const data = await response.json();
      console.log('[useRegisterUser] Registered user:', data);
      return data;
    } catch (err: any) {
      console.error('[useRegisterUser] Register failed:', err.message);
      setError(err.message);
      Alert.alert('Error', 'Failed to register user.');
      return null;
    } finally {
      setIsRegistering(false);
    }
  };
  const deleteUser = async (userId: string) => {
    const response = await fetch(`${API_URL}/users/${userId}`, { method: 'DELETE' });
    return response.ok;
  };

  return { registerUser, isRegistering, error, deleteUser };
};
