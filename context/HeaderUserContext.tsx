import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../models/User';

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

  const refreshUser = async () => {
    console.log('[HeaderUser] Refreshing user data');
    setLoading(true);
    try {
      const storedData = localStorage.getItem('user_data');
      const storedRole = localStorage.getItem('user_role');
      
      if (storedData && storedRole) {
        const userData = JSON.parse(storedData);
        console.log('[HeaderUser] Loaded user data:', userData);
        setUser(userData);
      } else {
        console.log('[HeaderUser] No stored user data found');
        setUser(null);
      }
    } catch (err) {
      console.error('Failed to load header user:', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // Initial load of user data
  useEffect(() => {
    const initializeUser = async () => {
      console.log('[HeaderUser] Initializing user data');
      await refreshUser();
    };
    initializeUser();
  }, []);

  // Debug logging for state changes
  useEffect(() => {
    console.log('[HeaderUser] State updated:', { user, loading });
  }, [user, loading]);

  return (
    <HeaderUserContext.Provider value={{ user, loading, refreshUser }}>
      {children}
    </HeaderUserContext.Provider>
  );
};

export default HeaderUserProvider;