import { testConnection } from './connection';

export async function runMongoTest(): Promise<void> {
  console.log('🧪 Testing MongoDB connection...');
  
  try {
    const isConnected = await testConnection();
    
    if (isConnected) {
      console.log('✅ MongoDB is running and accessible!');
      console.log('📍 Connection: mongodb://localhost:27017');
      console.log('🗄️ Database: quizxo');
    } else {
      console.log('❌ MongoDB connection failed');
      console.log('💡 Make sure MongoDB is running on localhost:27017');
    }
  } catch (error) {
    console.error('❌ Test error:', error);
  }
}
