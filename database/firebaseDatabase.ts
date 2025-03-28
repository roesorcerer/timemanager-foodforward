import firestore from "@react-native-firebase/firestore";
import { IDatabase } from "./IDatabase";

export class FirestoreDatabase implements IDatabase {

  /**
   * Retrieve a document from Firestore.
   * @param collection - The Firestore collection name.
   * @param docId - The document ID to retrieve.
   * @returns Document (if found, else null and logs error)
   */
  public async getItem(collection: string, docId: string): Promise<any | null> {
    try {
      const doc = await firestore().collection(collection).doc(docId).get();
      return doc.exists ? doc.data() : null;
    } catch (error) {
      console.error("Firestore getItem error:", error);
      return null;
    }
  }

  /**
   * Store a document in Firestore.
   * @param collection - The Firestore collection name.
   * @param docId - The document ID.
   * @param value - The data object to store.
   * @returns void, but logs error if occurs
   */
  public async setItem(collection: string, docId: string, value: any): Promise<void> {
    try {
      return await firestore().collection(collection).doc(docId).set(value);
    } catch (error) {
      console.error("Firestore setItem error:", error);
    }
  }

  /**
   * Remove a document from Firestore.
   * @param collection - The Firestore collection name.
   * @param docId - The document ID to remove.
   * @returns void, but logs error if occurs.
   */
  public async removeItem(collection: string, docId: string): Promise<void> {
    try {
      return await firestore().collection(collection).doc(docId).delete();
    } catch (error) {
      console.error("Firestore removeItem error:", error);
    }
  }
}
