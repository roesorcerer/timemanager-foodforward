// components/AppMenu.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { router } from 'expo-router';

interface AppMenuProps {
  isVisible: boolean;
  onClose: () => void;
  userName: string;
  userEmail: string;
  profileImage: any; // Image source
}

const AppMenu = ({ isVisible, onClose, userName, userEmail, profileImage }: AppMenuProps) => {
  if (!isVisible) return null;

  const handleNavigation = (route: any) => {
    router.push(route);
    onClose();
  };

  const handleLogout = () => {
    // Implement logout logic here
    console.log('User logged out');
    onClose();
    // Navigate to login screen
    router.replace('/user');
  };

  return (
    <View style={styles.overlay}>
      <TouchableOpacity style={styles.closeArea} onPress={onClose} />
      
      <View style={styles.menuContainer}>
        {/* User Profile Header */}
        <View style={styles.userHeader}>
          <Image source={profileImage} style={styles.profileImage} />
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{userName}</Text>
            <Text style={styles.userEmail}>{userEmail}</Text>
          </View>
        </View>
        
        {/* Menu Options */}
        <ScrollView style={styles.menuItems}>
          <TouchableOpacity 
            style={[styles.menuItem, styles.activeMenuItem]} 
            onPress={() => handleNavigation('/(tabs)/home')}
          >
            <FontAwesome5 name="th-large" size={20} color="#5a4fcf" />
            <Text style={[styles.menuItemText, styles.activeMenuItemText]}>Home</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => handleNavigation('/reports')}
          >
            <FontAwesome5 name="file-alt" size={20} color="#666" />
            <Text style={styles.menuItemText}>Reports</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => handleNavigation('/timeentry')}
          >
            <FontAwesome5 name="clock" size={20} color="#666" />
            <Text style={styles.menuItemText}>Time Entry</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => handleNavigation('/notifications')}
          >
            <FontAwesome5 name="bell" size={20} color="#666" />
            <Text style={styles.menuItemText}>Notifications</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => handleNavigation('/profile')}
          >
            <FontAwesome5 name="user" size={20} color="#666" />
            <Text style={styles.menuItemText}>Profile</Text>
          </TouchableOpacity>
        </ScrollView>
        
        {/* Bottom Menu Options */}
        <View style={styles.bottomMenu}>
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => handleNavigation('/settings')}
          >
            <FontAwesome5 name="cog" size={20} color="#666" />
            <Text style={styles.menuItemText}>Settings</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={handleLogout}
          >
            <FontAwesome5 name="sign-out-alt" size={20} color="#666" />
            <Text style={styles.menuItemText}>Log out</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    zIndex: 10,
    flexDirection: 'row',
  },
  closeArea: {
    flex: 1,
  },
  menuContainer: {
    width: '70%',
    backgroundColor: '#F0EEF8', // Light purple background
    height: '100%',
    paddingTop: 40,
    flexDirection: 'column',
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  userInfo: {
    marginLeft: 10,
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  userEmail: {
    fontSize: 12,
    color: '#666',
  },
  menuItems: {
    flex: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  activeMenuItem: {
    backgroundColor: '#E0DDEF', // Light purple background for active item
  },
  menuItemText: {
    fontSize: 16,
    marginLeft: 15,
    color: '#333',
  },
  activeMenuItemText: {
    color: '#5a4fcf', // Purple text for active item
    fontWeight: '600',
  },
  bottomMenu: {
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
    paddingVertical: 10,
  },
});

export default AppMenu;