// User storage service - handles local storage of user authentication data
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '@/models/User';

export class UserStorageService {
  private static readonly userDataKey = 'user_data';
  private static readonly userRoleKey = 'user_role';

  // Get stored user data from AsyncStorage
  // Used by: useAuthenticatedUser hook to determine current user
  async getStoredUser(): Promise<User | null> {
      const [storedData, storedRole] = await Promise.all([
        AsyncStorage.getItem(UserStorageService.userDataKey),
        AsyncStorage.getItem(UserStorageService.userRoleKey)
      ]);
      if (!storedData || !storedRole) {
        return null;
      }

      const userData = JSON.parse(storedData);      
      // Validate required user data fields
      if (!userData.id || !userData.email || !userData.name || !userData.role || userData.max_hours) {
        return null;
      }

      return userData;
  }

  // Store user data in AsyncStorage
  // Used by: Authentication flow when user logs in
  async storeUser(user: User): Promise<void> {

      await Promise.all([
        AsyncStorage.setItem(UserStorageService.userDataKey, JSON.stringify(user)),
        AsyncStorage.setItem(UserStorageService.userRoleKey, user.role)
      ]);

  }

  // Clear stored user data
  // Used by: Logout functionality
  async clearUser(): Promise<void> {
      await Promise.all([
        AsyncStorage.removeItem(UserStorageService.userDataKey),
        AsyncStorage.removeItem(UserStorageService.userRoleKey)
      ]);
  }
}

export const userStorageService = new UserStorageService();
