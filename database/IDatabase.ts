/**
* General database interface
* This is where we will set the promises (return types) for database calls
* The idea is if you have a new database connection, you can use this interface to implement it
*/
export interface IDatabase {

    getItem (...args: any[]): Promise<any | null>;
    setItem (...args: any[]): Promise<void>;
    removeItem (...args: any[]): Promise<void>;
  }
  