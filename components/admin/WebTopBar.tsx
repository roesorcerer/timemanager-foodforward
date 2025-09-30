import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useHeaderUser } from '../../context/HeaderUserContext';

interface WebTopBarProps {
  onMenuPress: () => void;
  showMenuButton: boolean;
}

const WebTopBar: React.FC<WebTopBarProps> = ({ onMenuPress, showMenuButton }) => {
  const { user } = useHeaderUser();

  const currentDate = new Date();
  const dateString = currentDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <View style={styles.topBar}>
      <View style={styles.leftSection}>
        {showMenuButton && (
          <TouchableOpacity
            style={styles.menuButton}
            onPress={onMenuPress}
          >
            <FontAwesome5 name="bars" size={20} color="#374151" />
          </TouchableOpacity>
        )}
        
        <View style={styles.titleSection}>
          <Text style={styles.title}>Admin Dashboard</Text>
          <Text style={styles.date}>{dateString}</Text>
        </View>
      </View>

      <View style={styles.rightSection}>
        {/* Notifications */}
        <TouchableOpacity style={styles.iconButton}>
          <FontAwesome5 name="bell" size={18} color="#6b7280" />
          <View style={styles.notificationBadge}>
            <Text style={styles.badgeText}>3</Text>
          </View>
        </TouchableOpacity>

        {/* Settings */}
        <TouchableOpacity style={styles.iconButton}>
          <FontAwesome5 name="cog" size={18} color="#6b7280" />
        </TouchableOpacity>

        {/* User Profile */}
        <View style={styles.userProfile}>
          <FontAwesome5 name="user-circle" size={32} color="#6b7280" />
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name || 'Admin'}</Text>
            <Text style={styles.userRole}>Administrator</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    ...Platform.select({
      web: {
        position: 'sticky' as any,
        top: 0,
        zIndex: 10,
      }
    })
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuButton: {
    padding: 8,
    marginRight: 16,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
  },
  titleSection: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 2,
  },
  date: {
    fontSize: 14,
    color: '#6b7280',
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconButton: {
    position: 'relative',
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f9fafb',
    ...Platform.select({
      web: {
        cursor: 'pointer' as any,
      }
    })
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#ef4444',
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: 'bold',
  },
  userProfile: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    borderLeftWidth: 1,
    borderLeftColor: '#e5e7eb',
  },
  userInfo: {
    marginLeft: 12,
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  userRole: {
    fontSize: 12,
    color: '#6b7280',
  },
});

export default WebTopBar;