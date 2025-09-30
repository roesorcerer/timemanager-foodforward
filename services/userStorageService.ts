// User storage service - handles local storage of user authentication data
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '@/models/User';

export class UserStorageService {
  private static readonly userDataKey = 'user_data';
  private static readonly userRoleKey = 'user_role';

  // Get stored user data from AsyncStorage
  // Used by: useAuthenticatedUser hook to determine current user
  async getStoredUser(): Promise<User | null> {
    try {
      const [storedData, storedRole] = await Promise.all([
        AsyncStorage.getItem(UserStorageService.userDataKey),
        AsyncStorage.getItem(UserStorageService.userRoleKey)
      ]);

      if (!storedData || !storedRole) {
        console.log('[UserStorage] No stored user data found');
        return null;
      }

      const userData = JSON.parse(storedData);
      
      // Validate required user data fields
      if (!userData.id || !userData.email || !userData.name || !userData.role) {
        console.error('[UserStorage] Invalid stored user data format');
        return null;
      }

      console.log('[UserStorage] Retrieved user data:', userData.id);
      return userData;
    } catch (error) {
      console.error('[UserStorage] Error retrieving stored user:', error);
      return null;
    }
  }

  // Store user data in AsyncStorage
  // Used by: Authentication flow when user logs in
  async storeUser(user: User): Promise<void> {
    try {
      await Promise.all([
        AsyncStorage.setItem(UserStorageService.userDataKey, JSON.stringify(user)),
        AsyncStorage.setItem(UserStorageService.userRoleKey, user.role)
      ]);
      console.log('[UserStorage] User data stored successfully');
    } catch (error) {
      console.error('[UserStorage] Error storing user data:', error);
      throw error;
    }
  }

  // Clear stored user data
  // Used by: Logout functionality
  async clearUser(): Promise<void> {
    try {
      await Promise.all([
        AsyncStorage.removeItem(UserStorageService.userDataKey),
        AsyncStorage.removeItem(UserStorageService.userRoleKey)
      ]);
      console.log('[UserStorage] User data cleared successfully');
    } catch (error) {
      console.error('[UserStorage] Error clearing user data:', error);
      throw error;
    }
  }
}

export const userStorageService = new UserStorageService();
