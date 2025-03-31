// database/firebaseDatabase.ts
import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { IDatabase } from './IDatabase';

export class FirestoreDatabase implements IDatabase {
  public async getItem(collection: string, docId: string) {
    try {
      const docRef = doc(db, collection, docId);
      const docSnap = await getDoc(docRef);
      return docSnap.exists() ? docSnap.data() : null;
    } catch (error) {
      console.error('Firestore getItem error:', error);
      return null;
    }
  }

  public async setItem(collection: string, docId: string, value: any) {
    try {
      const docRef = doc(db, collection, docId);
      await setDoc(docRef, value);
    } catch (error) {
      console.error('Firestore setItem error:', error);
    }
  }

  public async removeItem(collection: string, docId: string) {
    try {
      const docRef = doc(db, collection, docId);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Firestore removeItem error:', error);
    }
  }
}
