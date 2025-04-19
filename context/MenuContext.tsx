import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../config/firebase';
import { API_URL } from '../config/env';
import { User } from '../models/Users';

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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = auth.currentUser;
      console.log('[HeaderContext] Current UID:', currentUser?.uid);
      if (!currentUser) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_URL}/users/${currentUser.uid}`);
        const data = await res.json();
        setUser(data);
      } catch (err) {
        console.error('[HeaderUserProvider] Error fetching user:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  return (
    <HeaderUserContext.Provider value={{ user, loading }}>
      {children}
    </HeaderUserContext.Provider>
  );
};

export default HeaderUserProvider;
