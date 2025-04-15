// context/MenuContext.tsx
import React, { createContext, useState, useContext } from 'react';

// We need to import the correct Header component
import Header from '../components/Header';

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

const MenuProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  const openMenu = () => setIsMenuVisible(true);
  const closeMenu = () => setIsMenuVisible(false);

  return (
    <MenuContext.Provider value={{ openMenu, closeMenu }}>
      {children}
      <Header isVisible={isMenuVisible} onClose={closeMenu} onOpen={openMenu}/>
    </MenuContext.Provider>
  );
};

export default MenuProvider;