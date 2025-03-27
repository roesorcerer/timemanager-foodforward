import { IDatabase } from "./IDatabase";
import { FirestoreDatabase } from "./firebaseDatabase";
import { PlaceholderDatabseObject } from "./placeholderDatabase";

class DatabaseService {
  private static instance: DatabaseService;
  private database: IDatabase;

  // constructer - defines database type
  private constructor(databaseType: "firestore" | "async") {
    this.database = databaseType === "firestore" ? new FirestoreDatabase() : new PlaceholderDatabseObject();
  }

  /**
   * Retrieve the desired database instance
   * @default async
   */
  public static getInstance(databaseType: "firestore" | "async" = "async"): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService(databaseType);
    }
    return DatabaseService.instance;
  }

  public getDatabase(): IDatabase {
    return this.database;
  }
}

export default DatabaseService;
