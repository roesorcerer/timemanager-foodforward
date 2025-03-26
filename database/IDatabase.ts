/**
* General database interface
* This is where we will set the promises (return types) for database calls
* The idea is if you have a new database connection, you can use this interface to implement it
*/
export interface IDatabase {

    getItem(collection: string, key: string): Promise<any | null>;
    setItem(collection: string, key: string, value: any): Promise<void>;
    removeItem(collection: string, key: string): Promise<void>;
  }
  