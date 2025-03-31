import AsyncStorage from '@react-native-async-storage/async-storage';
import { IDatabase } from "./IDatabase";

export class AsyncDatabase implements IDatabase {

  //need more than data saving at runtime so that I can test functionality like multiple users. 
  //Not using this for now. 
  /**
   * retrieve a document value in Async storage.
   * @param key - document key
   * @returns Document (if found, else null and logs error)
   */
    public async getItem(key: string, value: string): Promise<any | null> {
        try {
            return await AsyncStorage.getItem(key);
        } catch (error) {
            console.error("async getItem error:", error);
            return null;
        }
  }

  /**
   * Set or store a value in async storage
   * @param key - document key
   * @param value - desired value.
   * @returns void, but logs error if occurs
   */
  public async setItem(key: string, value: string): Promise<void> {
    try {
      return await AsyncStorage.setItem(key, value);
    } catch (error) {
      console.error("Firestore setItem error:", error);
    }
  }

  /**
   * Remove a key-value pair from async storage
   * @param key - The Firestore collection name.
   * @returns void, but logs error if occurs.
   */
  public async removeItem(key: string): Promise<void> {
    try {
      return await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error("Firestore removeItem error:", error);
    }
  }
}
