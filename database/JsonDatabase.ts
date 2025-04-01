/*Working on this stinky file later
import { IDatabase } from "./IDatabase";
import * as FileSystem from 'expo-file-system';
import { Asset } from 'expo-asset';
import initialData from '../assets/data/data.json';

export interface AppData {
  userProfile?: {
    id: string;
    name: string;
    email: string;
    role: string;
    
  };
  clockLogs: Array<{
    type: "in" | "out";
    timestamp: string;
  }>;
}


const FILE_NAME = 'data.json';
const FILE_URI = FileSystem.documentDirectory + FILE_NAME;

export class JsonDatabase implements IDatabase {


  async initDataFile(): Promise<void> {
    const fileInfo = await FileSystem(FILE_URI);
    if (!fileInfo.exists) {
      try {
        
        const asset = Asset.fromModule(require('../assets/data/data.json'));
        await asset.downloadAsync();
        
        if (asset.localUri) {
          await FileSystem.copyAsync({
            from: asset.localUri,
            to: FILE_URI,
          });
          console.log('Copied bundled JSON to', FILE_URI);
        } else {
          
          await FileSystem.writeAsStringAsync(FILE_URI, JSON.stringify(initialData));
          console.log('Wrote initial data to', FILE_URI);
        }
      } catch (error) {
        console.error('Error initializing data file:', error);
      }
    }
  }


  async getAppData(): Promise<AppData> {
    await this.initDataFile();
    try {
      const json = await FileSystem.readAsStringAsync(FILE_URI);
      return JSON.parse(json);
    } catch (error) {
      console.error('JsonDatabase getAppData error:', error);
      return { clockLogs: [] };
    }
  }


  async setAppData(data: AppData): Promise<void> {
    try {
      await FileSystem.writeAsStringAsync(FILE_URI, JSON.stringify(data));
    } catch (error) {
      console.error('JsonDatabase setAppData error:', error);
    }
  }

  
  // IDatabase interface methods
  async getItem(key: string): Promise<any | null> {
    
    return null;
  }

  async setItem(key: string, value: any): Promise<void> {
    
  }

  async removeItem(key: string): Promise<void> {
    
  }

  // --- Custom helper methods ---
  async getUserProfile(): Promise<AppData['userProfile']> {
    const data = await this.getAppData();
    return data.userProfile;
  }

  async setUserProfile(profile: AppData['userProfile']): Promise<void> {
    const data = await this.getAppData();
    data.userProfile = profile;
    await this.setAppData(data);
  }

  async addClockLog(log: { type: "in" | "out"; timestamp: string }): Promise<void> {
    const data = await this.getAppData();
    data.clockLogs.push(log);
    await this.setAppData(data);
  }

  async getClockLogs(): Promise<Array<{ type: "in" | "out"; timestamp: string }>> {
    const data = await this.getAppData();
    return data.clockLogs;
  }  
} */