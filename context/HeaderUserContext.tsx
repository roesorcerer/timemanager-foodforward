import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../models/Users';
import { API_URL } from '../config/env';
import { auth, onAuthStateChanged } from '../config/firebase';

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
      const res = await fetch(`${API_URL}/api/users/${uid}`);
      if (!res.ok) {
        console.error(`Failed to fetch user data: ${res.status} ${res.statusText}`);
        return;
      }
      const data = await res.json();
      console.log('[HeaderUser] Loaded user data:', data);
      setUser(data);
    } catch (err) {
      console.error('Failed to load header user:', err);
    }
  };

  const refreshUser = async () => {
    console.log('[HeaderUser] Refreshing user data');
    const currentUser = auth.currentUser;
    if (currentUser) {
      await fetchUserData(currentUser.uid);
    }
  };

  useEffect(() => {
    console.log('[HeaderUser] Setting up auth state listener');
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('[HeaderUser] Auth state changed:', firebaseUser?.uid);
      
      if (!firebaseUser) {
        console.log('[HeaderUser] No user logged in');
        setUser(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        await fetchUserData(firebaseUser.uid);
      } catch (err) {
        console.error('[HeaderUser] Error in auth state change:', err);
      } finally {
        setLoading(false);
      }
    });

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