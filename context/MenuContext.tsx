// context/MenuContext.tsx
import React, { createContext, useState, useContext } from 'react';
import AppMenu from '../components/Menu';

interface MenuContextType {
  openMenu: () => void;
  closeMenu: () => void;
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);

export const useMenu = () => {
  const context = useContext(MenuContext);
  if (!context) {
    throw new Error('useMenu must be used within a MenuProvider');
  }
  return context;
};

export const MenuProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  
  const openMenu = () => setIsMenuVisible(true);
  const closeMenu = () => setIsMenuVisible(false);
  
  return (
    <MenuContext.Provider value={{ openMenu, closeMenu }}>
      {children}
      <AppMenu 
        isVisible={isMenuVisible} 
        onClose={closeMenu}
        userName="Sarah Smith"
        userEmail="sarahsmith@email.abc"
        profileImage={require('../assets/images/logo.jpeg')} // Replace with actual profile image
      />
    </MenuContext.Provider>
  );
};