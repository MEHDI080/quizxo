import { MongoClient, Db } from 'mongodb';

const MONGODB_URI = 'mongodb://localhost:27017';
const DB_NAME = 'quizxo';

let client: MongoClient | null = null;
let database: Db | null = null;

export async function connectToDatabase(): Promise<Db> {
  if (database) {
    return database;
  }

  try {
    client = new MongoClient(MONGODB_URI);
    await client.connect();
    database = client.db(DB_NAME);
    console.log('✅ Connected to MongoDB successfully');
    return database;
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB:', error);
    throw error;
  }
}

export async function disconnectFromDatabase(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    database = null;
    console.log('Disconnected from MongoDB');
  }
}

export function getDatabase(): Db | null {
  return database;
}

export async function testConnection(): Promise<boolean> {
  try {
    const db = await connectToDatabase();
    await db.admin().ping();
    console.log('✅ MongoDB connection test successful');
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection test failed:', error);
    return false;
  }
}

export { MONGODB_URI, DB_NAME };
