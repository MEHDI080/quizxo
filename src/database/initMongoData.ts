import { connectToDatabase } from './connection';

export async function initializeMongoData(): Promise<void> {
  try {
    console.log('🚀 Initializing MongoDB data...');
    
    const db = await connectToDatabase();
    
    // Create collections with initial data
    const usersCollection = db.collection('users');
    const categoriesCollection = db.collection('categories');
    const questionsCollection = db.collection('questions');
    const quizResultsCollection = db.collection('quizresults');
    
    // Check if collections exist and have data
    const userCount = await usersCollection.countDocuments();
    const categoryCount = await categoriesCollection.countDocuments();
    
    console.log(`📊 Current data: Users: ${userCount}, Categories: ${categoryCount}`);
    
    if (categoryCount === 0) {
      console.log('📝 Creating default categories...');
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
        },
        {
          title: 'Littérature',
          icon: 'musical-notes',
          color: '#F39C12',
          description: 'Questions sur les livres, les auteurs et les mouvements littéraires',
          isActive: true,
          questionCount: 0,
          createdAt: new Date()
        },
        {
          title: 'Sports',
          icon: 'football',
          color: '#E74C3C',
          description: 'Questions sur les sports, les athlètes et les compétitions',
          isActive: true,
          questionCount: 0,
          createdAt: new Date()
        },
        {
          title: 'Technologie',
          icon: 'desktop',
          color: '#34495E',
          description: 'Questions sur l\'informatique, les gadgets et l\'innovation',
          isActive: true,
          questionCount: 0,
          createdAt: new Date()
        },
        {
          title: 'Art',
          icon: 'palette',
          color: '#8E44AD',
          description: 'Questions sur les peintres, les mouvements artistiques et les œuvres',
          isActive: true,
          questionCount: 0,
          createdAt: new Date()
        },
        {
          title: 'Divertissement',
          icon: 'game-controller',
          color: '#E67E22',
          description: 'Questions sur les films, la musique et les jeux vidéo',
          isActive: true,
          questionCount: 0,
          createdAt: new Date()
        }
      ];
      
      await categoriesCollection.insertMany(defaultCategories);
      console.log('✅ Default categories created successfully!');
    }
    
    // Create sample questions for Science category
    const questionCount = await questionsCollection.countDocuments();
    if (questionCount === 0) {
      console.log('📝 Creating sample questions...');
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
          },
          {
            categoryId: scienceCategory._id,
            question: 'La Terre tourne autour du Soleil en environ ?',
            options: ['365 jours', '30 jours', '24 heures', '12 mois'],
            correctAnswer: '365 jours',
            difficulty: 'easy',
            type: 'multiple',
            isActive: true,
            createdAt: new Date()
          }
        ];
        
        await questionsCollection.insertMany(sampleQuestions);
        console.log('✅ Sample questions created successfully!');
      }
    }
    
    // Display all collections
    const collections = await db.listCollections().toArray();
    console.log('📋 Available collections:');
    collections.forEach(collection => {
      console.log(`  - ${collection.name}`);
    });
    
    console.log('✅ MongoDB initialization completed!');
    
  } catch (error) {
    console.error('❌ Error initializing MongoDB data:', error);
  }
}
