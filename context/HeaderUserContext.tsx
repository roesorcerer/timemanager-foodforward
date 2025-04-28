import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../models/Users';
import { API_URL } from '../config/env';
import { auth, onAuthStateChanged } from '../config/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getUserData, getUserRole, storeUserData } from '../config/firebase';

interface HeaderUserContextType {
  user: User | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
}

const HeaderUserContext = createContext<HeaderUserContextType>({
  user: null,
  loading: true,
  refreshUser: async () => {},
});

export const useHeaderUser = () => useContext(HeaderUserContext);

const HeaderUserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchUserData = async (uid: string) => {
    console.log('[HeaderUser] Fetching data for user:', uid);
    try {
      // First try to get from AsyncStorage
      const storedData = await getUserData();
      const storedRole = await getUserRole();
      
      console.log('[HeaderUser] Retrieved from storage:', { storedData, storedRole });
      
      if (storedData && storedRole) {
        console.log('[HeaderUser] Loaded user data from storage:', { ...storedData, role: storedRole });
        const userWithRole = { ...storedData, role: storedRole as 'admin' | 'user' };
        setUser(userWithRole);
        return userWithRole;
      }

      // If not in storage, fetch from API
      const res = await fetch(`${API_URL}/api/users/${uid}`);
      if (!res.ok) {
        console.error(`Failed to fetch user data: ${res.status} ${res.statusText}`);
        return null;
      }
      const data = await res.json();
      console.log('[HeaderUser] Loaded user data from API:', data);
      
      // Store the data with the correct role
      await storeUserData({
        id: data.id,
        email: data.email,
        name: data.name,
        profilePic: data.profilePic || ''
      }, data.role);
      
      // Set the user with the correct role
      const userWithRole = { ...data, role: data.role };
      setUser(userWithRole);
      return userWithRole;
    } catch (err) {
      console.error('Failed to load header user:', err);
      return null;
    }
  };

  const refreshUser = async () => {
    console.log('[HeaderUser] Refreshing user data');
    try {
      // First try to get from storage
      const storedData = await getUserData();
      const storedRole = await getUserRole();
      
      if (storedData && storedRole) {
        console.log('[HeaderUser] Loaded user from storage:', { ...storedData, role: storedRole });
        const userWithRole = { ...storedData, role: storedRole as 'admin' | 'user' };
        setUser(userWithRole);
        return;
      }

      // If no stored data, try Firebase
      const currentUser = auth.currentUser;
      if (currentUser) {
        await fetchUserData(currentUser.uid);
      }
    } catch (error) {
      console.error('[HeaderUser] Error refreshing user:', error);
    }
  };

  useEffect(() => {
    console.log('[HeaderUser] Setting up auth state listener');
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('[HeaderUser] Auth state changed:', firebaseUser?.uid);
      
      if (!firebaseUser) {
        console.log('[HeaderUser] No Firebase user, checking for mock user data');
        // Check for mock user data in AsyncStorage
        try {
          const mockUserData = await AsyncStorage.getItem('mock_user_data');
          if (mockUserData) {
            const parsedUser = JSON.parse(mockUserData);
            console.log('[HeaderUser] Loaded mock user data:', parsedUser);
            setUser(parsedUser);
          } else {
            console.log('[HeaderUser] No mock user data found');
            setUser(null);
          }
        } catch (err) {
          console.error('[HeaderUser] Error loading mock user data:', err);
          setUser(null);
        }
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const userData = await fetchUserData(firebaseUser.uid);
        if (!userData) {
          console.log('[HeaderUser] No user data found, trying storage');
          const storedData = await getUserData();
          const storedRole = await getUserRole();
          if (storedData && storedRole) {
            const userWithRole = { ...storedData, role: storedRole as 'admin' | 'user' };
            setUser(userWithRole);
          }
        }
      } catch (err) {
        console.error('[HeaderUser] Error in auth state change:', err);
      } finally {
        setLoading(false);
      }
    });

    // Initial data fetch
    refreshUser();

    return () => {
      console.log('[HeaderUser] Cleaning up auth state listener');
      unsubscribe();
    };
  }, []);

  return (
    <HeaderUserContext.Provider value={{ user, loading, refreshUser }}>
      {children}
    </HeaderUserContext.Provider>
  );
};

export default HeaderUserProvider;
