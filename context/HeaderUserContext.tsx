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
    try {
      const res = await fetch(`${API_URL}/users/${uid}`);
      if (!res.ok) throw new Error('Failed to fetch user data');
      const data = await res.json();
      console.log('[HeaderUser] Loaded user:', data);
      setUser(data);
    } catch (err) {
      console.error('Failed to load header user:', err);
      setUser(null);
    }
  };

  const refreshUser = async () => {
    const currentUser = auth.currentUser;
    if (currentUser) {
      await fetchUserData(currentUser.uid);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      await fetchUserData(firebaseUser.uid);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <HeaderUserContext.Provider value={{ user, loading, refreshUser }}>
      {children}
    </HeaderUserContext.Provider>
  );
};

export default HeaderUserProvider;
