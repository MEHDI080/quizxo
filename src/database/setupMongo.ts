import { MongoClient, Db } from 'mongodb';

const MONGODB_URI = 'mongodb://localhost:27017';
const DB_NAME = 'quizxo';

export async function setupMongoDB(): Promise<void> {
  console.log('🚀 Setting up MongoDB...');
  
  try {
    // Connect to MongoDB
    const client = new MongoClient(MONGODB_URI);
    await client.connect();
    console.log('✅ Connected to MongoDB server');
    
    const db = client.db(DB_NAME);
    console.log(`📂 Using database: ${DB_NAME}`);
    
    // Test connection
    await db.admin().ping();
    console.log('✅ MongoDB connection test successful');
    
    // Create collections if they don't exist
    const collections = ['users', 'categories', 'questions', 'quizresults'];
    
    for (const collectionName of collections) {
      const exists = await db.listCollections({ name: collectionName }).toArray();
      if (exists.length === 0) {
        await db.createCollection(collectionName);
        console.log(`✅ Created collection: ${collectionName}`);
      } else {
        console.log(`📁 Collection already exists: ${collectionName}`);
      }
    }
    
    // Insert sample data if collections are empty
    await insertSampleData(db);
    
    // Show database info
    const stats = await db.stats();
    console.log('\n📊 Database Statistics:');
    console.log(`  🗄️ Database: ${stats.db}`);
    console.log(`  📚 Collections: ${stats.collections}`);
    console.log(`  📏 Size: ${(stats.dataSize / 1024).toFixed(2)} KB`);
    
    await client.close();
    console.log('✅ MongoDB setup completed!');
    
  } catch (error) {
    console.error('❌ MongoDB setup failed:', error);
    throw error;
  }
}

async function insertSampleData(db: Db): Promise<void> {
  console.log('\n📝 Inserting sample data...');
  
  // Check if categories exist
  const categoriesCollection = db.collection('categories');
  const categoryCount = await categoriesCollection.countDocuments();
  
  if (categoryCount === 0) {
    const defaultCategories = [
      {
        title: 'Science',
        icon: 'flask',
        color: '#3498DB',
        description: 'Questions sur les sciences, la physique, la chimie et la biologie',
        isActive: true,
        questionCount: 0,
        createdAt: new Date()
      },
      {
        title: 'Histoire',
        icon: 'book',
        color: '#9B59B6',
        description: 'Questions sur l\'histoire mondiale, les événements et les personnages',
        isActive: true,
        questionCount: 0,
        createdAt: new Date()
      },
      {
        title: 'Géographie',
        icon: 'globe',
        color: '#1ABC9C',
        description: 'Questions sur les pays, les capitales et les phénomènes géographiques',
        isActive: true,
        questionCount: 0,
        createdAt: new Date()
      }
    ];
    
    await categoriesCollection.insertMany(defaultCategories);
    console.log(`✅ Inserted ${defaultCategories.length} categories`);
  } else {
    console.log(`📁 Categories already exist: ${categoryCount} documents`);
  }
  
  // Check if questions exist
  const questionsCollection = db.collection('questions');
  const questionCount = await questionsCollection.countDocuments();
  
  if (questionCount === 0) {
    const scienceCategory = await categoriesCollection.findOne({ title: 'Science' });
    
    if (scienceCategory) {
      const sampleQuestions = [
        {
          categoryId: scienceCategory._id,
          question: 'Quelle est la vitesse de la lumière dans le vide ?',
          options: ['299 792 458 m/s', '150 000 000 m/s', '1 000 000 m/s', '500 000 000 m/s'],
          correctAnswer: '299 792 458 m/s',
          difficulty: 'medium',
          type: 'multiple',
          isActive: true,
          createdAt: new Date()
        },
        {
          categoryId: scienceCategory._id,
          question: 'Quel est le symbole chimique de l\'or ?',
          options: ['Au', 'Ag', 'Fe', 'Cu'],
          correctAnswer: 'Au',
          difficulty: 'easy',
          type: 'multiple',
          isActive: true,
          createdAt: new Date()
        }
      ];
      
      await questionsCollection.insertMany(sampleQuestions);
      console.log(`✅ Inserted ${sampleQuestions.length} questions`);
    }
  } else {
    console.log(`📁 Questions already exist: ${questionCount} documents`);
  }
  
  // Show all collections with document counts
  console.log('\n📋 Collection Summary:');
  const allCollections = await db.listCollections().toArray();
  
  for (const collection of allCollections) {
    const coll = db.collection(collection.name);
    const count = await coll.countDocuments();
    console.log(`  📁 ${collection.name}: ${count} documents`);
  }
}
