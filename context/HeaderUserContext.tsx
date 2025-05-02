import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../models/User';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const refreshUser = async () => {
    setLoading(true);
    try {
      const [storedData, storedRole] = await Promise.all([
        AsyncStorage.getItem('user_data'),
        AsyncStorage.getItem('user_role')
      ]);
      
      if (storedData && storedRole) {
        const userData = JSON.parse(storedData);
        setUser(userData);
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error('[HeaderUser] Failed to load user:', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Initial load of user data
  useEffect(() => {
    refreshUser();
  }, []);

  // Refresh when trigger changes
  useEffect(() => {
    refreshUser();
  }, [refreshTrigger]);

  const value = {
    user,
    loading,
    refreshUser: async () => {
      setRefreshTrigger(prev => prev + 1);
    }
  };

  return (
    <HeaderUserContext.Provider value={value}>
      {children}
    </HeaderUserContext.Provider>
  );
};

export default HeaderUserProvider;