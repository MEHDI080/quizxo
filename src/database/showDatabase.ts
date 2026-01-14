import { connectToDatabase } from './connection';

export async function showDatabaseContent(): Promise<void> {
  try {
    console.log('🔍 Connecting to MongoDB...');
    const db = await connectToDatabase();
    
    // List all collections
    const collections = await db.listCollections().toArray();
    console.log('\n📋 Available collections:');
    
    if (collections.length === 0) {
      console.log('  ❌ No collections found!');
      return;
    }
    
    for (const collection of collections) {
      console.log(`  📁 ${collection.name}`);
      
      // Count documents in each collection
      const coll = db.collection(collection.name);
      const count = await coll.countDocuments();
      console.log(`     📊 Documents count: ${count}`);
      
      if (count > 0) {
        // Show first few documents
        const samples = await coll.find({}).limit(3).toArray();
        console.log('     📄 Sample documents:');
        samples.forEach((doc, index) => {
          console.log(`       ${index + 1}.`, JSON.stringify(doc, null, 6));
        });
      }
      console.log('');
    }
    
    // Show database info
    const admin = db.admin();
    const dbStats = await admin.command({ dbStats: 1 });
    console.log('📊 Database Statistics:');
    console.log(`  🗄️ Database: quizxo`);
    console.log(`  📏 Size: ${(dbStats.dataSize / 1024).toFixed(2)} KB`);
    console.log(`  📚 Collections: ${dbStats.collections}`);
    
  } catch (error) {
    console.error('❌ Error showing database content:', error);
  }
}

// Function to create a simple test document
export async function createTestDocument(): Promise<void> {
  try {
    console.log('🔍 Creating test document...');
    const db = await connectToDatabase();
    
    const testDoc = {
      name: 'Test Document',
      createdAt: new Date(),
      message: 'MongoDB is working!',
      type: 'test'
    };
    
    await db.collection('test').insertOne(testDoc);
    console.log('✅ Test document created successfully!');
    
    // Verify it was created
    const found = await db.collection('test').findOne({ name: 'Test Document' });
    console.log('📄 Found document:', found);
    
  } catch (error) {
    console.error('❌ Error creating test document:', error);
  }
}
