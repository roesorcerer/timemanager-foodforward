import React, { createContext, useContext, useEffect, useState } from 'react';
import { User } from '../models/Users';
import { auth } from '../config/firebase';
import { API_URL } from '../config/env';
import { onAuthStateChanged } from 'firebase/auth';

interface HeaderUserContextType {
  user: User | null;
  loading: boolean;
}

const HeaderUserContext = createContext<HeaderUserContextType>({
  user: null,
  loading: true,
});

export const useHeaderUser = () => useContext(HeaderUserContext);

const HeaderUserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      const currentUser = auth.currentUser;
      if (!firebaseUser) {
        setUser(null);
        setLoading(false); 
        return;
      }

      try {
        const res = await fetch(`${API_URL}/users/${firebaseUser.uid}`);
        const data = await res.json();
        console.log('[HeaderUser] Loaded user:', data);
        setUser(data);
      } catch (err) {
        console.error('Failed to load header user:', err);
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe(); 

  }, []);

  return (
    <HeaderUserContext.Provider value={{ user, loading }}>
      {children}
    </HeaderUserContext.Provider>
  );
};

export default HeaderUserProvider;
