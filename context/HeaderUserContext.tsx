import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../models/User';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface HeaderUserContextType {
  user: User | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const HeaderUserContext = createContext<HeaderUserContextType>({
  user: null,
  loading: true,
  refreshUser: async () => {},
  logout: async () => {},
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
      
      console.log('[HeaderUser] Retrieved stored data:', {
        hasData: !!storedData,
        hasRole: !!storedRole,
        data: storedData,
        role: storedRole
      });
      
      if (storedData && storedRole) {
        const userData = JSON.parse(storedData);
        console.log('[HeaderUser] Loaded user data:', userData);
        
        // Validate user data
        if (!userData.id || !userData.email || !userData.name || !userData.role) {
          console.error('[HeaderUser] Invalid user data format:', userData);
          setUser(null);
          return;
        }
        
        setUser(userData);
      } else {
        console.log('[HeaderUser] No stored data found');
        setUser(null);
      }
    } catch (err) {
      console.error('[HeaderUser] Failed to load user:', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      console.log('[HeaderUser] Logging out user');
      await Promise.all([
        AsyncStorage.removeItem('user_data'),
        AsyncStorage.removeItem('user_role')
      ]);
      setUser(null);
      console.log('[HeaderUser] User logged out successfully');
    } catch (err) {
      console.error('[HeaderUser] Failed to logout:', err);
      throw err;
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
    },
    logout
  };

  return (
    <HeaderUserContext.Provider value={value}>
      {children}
    </HeaderUserContext.Provider>
  );
};

export default HeaderUserProvider;