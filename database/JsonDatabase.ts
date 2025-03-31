import AsyncStorage from '@react-native-async-storage/async-storage';
import { IDatabase } from "./IDatabase";

// Import the static JSON file
import initialData from '../assets/data/data.json';

export interface AppData {
  userProfile?: {
    id: string;
    name: string;
    email: string;
    role: string;
    
  };
  clockLogs: Array<{
    clockIn: string;
    clockOut: string | null;
  }>;
}

const DATA_KEY = 'appData';

export class JsonDatabase implements IDatabase {

  /**
   * Load app data from AsyncStorage.
   * If no data exists, initialize it with initialData.
   */
  async getAppData(): Promise<AppData> {
    try {
      const json = await AsyncStorage.getItem(DATA_KEY);
      if (json) {
        return JSON.parse(json);
      } else {
        // If no data, initialize with static JSON data
        await AsyncStorage.setItem(DATA_KEY, JSON.stringify(initialData));
        return initialData as unknown as AppData;
      }
    } catch (error) {
      console.error("JsonDatabase getAppData error:", error);
      return { clockLogs: [] };
    }
  }

  /**
   * Save app data to AsyncStorage.
   */
  async setAppData(data: AppData): Promise<void> {
    try {
      await AsyncStorage.setItem(DATA_KEY, JSON.stringify(data));
    } catch (error) {
      console.error("JsonDatabase setAppData error:", error);
    }
  }

  // IDatabase interface methods
  async getItem(key: string): Promise<any | null> {
    try {
      const json = await AsyncStorage.getItem(key);
      return json ? JSON.parse(json) : null;
    } catch (error) {
      console.error("JsonDatabase getItem error:", error);
      return null;
    }
  }

  async setItem(key: string, value: any): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("JsonDatabase setItem error:", error);
    }
  }

  async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error("JsonDatabase removeItem error:", error);
    }
  }

  // --- Custom helper methods ---

  async getUserProfile(): Promise<AppData["userProfile"]> {
    const data = await this.getAppData();
    return data.userProfile;
  }

  async setUserProfile(profile: AppData["userProfile"]): Promise<void> {
    const data = await this.getAppData();
    data.userProfile = profile;
    await this.setAppData(data);
  }

  async addClockLog(log: { clockIn: string; clockOut: string | null }): Promise<void> {
    const data = await this.getAppData();
    data.clockLogs.push(log);
    await this.setAppData(data);
  }

  async getClockLogs(): Promise<Array<{ clockIn: string; clockOut: string | null}>> {
    const data = await this.getAppData();
    return data.clockLogs;
  }
}
