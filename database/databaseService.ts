import { IDatabase } from "./IDatabase";
import { FirestoreDatabase } from "./firebaseDatabase";
import { AsyncDatabase } from "./asyncDatabase";
import { JsonDatabase } from "./JsonDatabase";

class DatabaseService {
  private static instance: DatabaseService;
  private database: IDatabase;

  // constructer - defines database type
  private constructor(databaseType: "firestore" | "async" | "json") {
    if (databaseType === "firestore") {
      this.database = new FirestoreDatabase();
    } else if (databaseType === "json") {
      this.database = new JsonDatabase();
    } else {
      this.database = new AsyncDatabase();
    }
  }

  /**
   * Retrieve the desired database instance
   * @default async
   */
  public static getInstance(databaseType: "firestore" | "async" | "json" = "json"): DatabaseService {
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
