import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ScrollView
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import { useHeaderUser } from '../../context/HeaderUserContext';

interface WebSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

const WebSidebar: React.FC<WebSidebarProps> = ({ isOpen, onToggle }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useHeaderUser();

  const navigationItems = [
    {
      icon: 'tachometer-alt',
      label: 'Dashboard',
      route: '/(admin)/manager',
      active: pathname === '/(admin)/manager'
    },
    {
      icon: 'calendar-check',
      label: 'Pending Shifts',
      route: '/(admin)/pending',
      active: pathname === '/(admin)/pending'
    },
    {
      icon: 'tasks',
      label: 'Manage Tasks',
      route: '/(admin)/tasks',
      active: pathname === '/(admin)/tasks'
    },
    {
      icon: 'users',
      label: 'Employees',
      route: '/(admin)/listemployee',
      active: pathname === '/(admin)/listemployee'
    }
  ];

  const handleNavigation = (route: string) => {
    router.push(route as any);
    if (Platform.OS !== 'web' || window.innerWidth < 768) {
      onToggle(); // Close sidebar on mobile
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.replace('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && Platform.OS === 'web' && (
        <TouchableOpacity
          style={styles.overlay}
          onPress={onToggle}
          activeOpacity={1}
        />
      )}
      
      {/* Sidebar */}
      <View 
        style={[
          styles.sidebar,
          isOpen ? styles.sidebarOpen : styles.sidebarClosed
        ]}
      >
        <ScrollView style={styles.scrollView}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <FontAwesome5 name="clock" size={24} color="#fff" />
              <Text style={styles.logoText}>TimeTrack</Text>
            </View>
            <Text style={styles.adminBadge}>Admin Portal</Text>
          </View>

          {/* User Info */}
          <View style={styles.userInfo}>
            <FontAwesome5 name="user-circle" size={40} color="#94a3b8" />
            <View style={styles.userDetails}>
              <Text style={styles.userName}>{user?.name}</Text>
              <Text style={styles.userRole}>Administrator</Text>
            </View>
          </View>

          {/* Navigation */}
          <View style={styles.navigation}>
            {navigationItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.navItem,
                  item.active && styles.navItemActive
                ]}
                onPress={() => handleNavigation(item.route)}
              >
                <FontAwesome5
                  name={item.icon}
                  size={18}
                  color={item.active ? '#3b82f6' : '#94a3b8'}
                  style={styles.navIcon}
                />
                <Text style={[
                  styles.navLabel,
                  item.active && styles.navLabelActive
                ]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.logoutButton}
              onPress={handleLogout}
            >
              <FontAwesome5 name="sign-out-alt" size={16} color="#ef4444" />
              <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 998,
    ...Platform.select({
      web: {
        position: 'fixed' as any,
      }
    })
  },
  sidebar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 280,
    backgroundColor: '#1e293b',
    zIndex: 999,
    borderRightWidth: 1,
    borderRightColor: '#334155',
    ...Platform.select({
      web: {
        position: 'fixed' as any,
        height: '100vh',
      }
    })
  },
  sidebarOpen: {
    transform: [{ translateX: 0 }],
  },
  sidebarClosed: {
    transform: [{ translateX: -280 }],
    ...Platform.select({
      web: {
        '@media (min-width: 768px)': {
          transform: [{ translateX: 0 }],
        }
      }
    })
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  logoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 12,
  },
  adminBadge: {
    fontSize: 12,
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  userDetails: {
    marginLeft: 12,
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  userRole: {
    fontSize: 14,
    color: '#94a3b8',
    marginTop: 2,
  },
  navigation: {
    flex: 1,
    paddingTop: 16,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginHorizontal: 12,
    borderRadius: 8,
  },
  navItemActive: {
    backgroundColor: '#1e40af',
  },
  navIcon: {
    width: 20,
  },
  navLabel: {
    fontSize: 16,
    color: '#94a3b8',
    marginLeft: 12,
    fontWeight: '500',
  },
  navLabelActive: {
    color: '#fff',
  },
  footer: {
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  logoutText: {
    fontSize: 16,
    color: '#ef4444',
    marginLeft: 8,
    fontWeight: '500',
  },
});

export default WebSidebar;