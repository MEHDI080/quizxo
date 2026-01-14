import { connectToDatabase } from './connection';
import { Category, Question, User } from './schemas';

export async function initializeDatabase(): Promise<void> {
  try {
    console.log('Initializing database...');
    const db = await connectToDatabase();
    
    // Create indexes for better performance
    await User.createIndexes();
    await Category.createIndexes();
    await Question.createIndexes();
    
    // Check if we have default categories, if not create them
    const categoryCount = await Category.countDocuments();
    if (categoryCount === 0) {
      console.log('Creating default categories...');
      await createDefaultCategories();
    }
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

async function createDefaultCategories(): Promise<void> {
  const defaultCategories = [
    {
      title: 'Science',
      icon: 'flask',
      color: '#3498DB',
      description: 'Questions sur les sciences, la physique, la chimie et la biologie'
    },
    {
      title: 'Histoire',
      icon: 'book',
      color: '#9B59B6',
      description: 'Questions sur l\'histoire mondiale, les événements et les personnages'
    },
    {
      title: 'Géographie',
      icon: 'globe',
      color: '#1ABC9C',
      description: 'Questions sur les pays, les capitales et les phénomènes géographiques'
    },
    {
      title: 'Littérature',
      icon: 'musical-notes',
      color: '#F39C12',
      description: 'Questions sur les livres, les auteurs et les mouvements littéraires'
    },
    {
      title: 'Sports',
      icon: 'football',
      color: '#E74C3C',
      description: 'Questions sur les sports, les athlètes et les compétitions'
    },
    {
      title: 'Technologie',
      icon: 'desktop',
      color: '#34495E',
      description: 'Questions sur l\'informatique, les gadgets et l\'innovation'
    },
    {
      title: 'Art',
      icon: 'palette',
      color: '#8E44AD',
      description: 'Questions sur les peintres, les mouvements artistiques et les œuvres'
    },
    {
      title: 'Divertissement',
      icon: 'game-controller',
      color: '#E67E22',
      description: 'Questions sur les films, la musique et les jeux vidéo'
    }
  ];

  for (const categoryData of defaultCategories) {
    const category = new Category(categoryData);
    await category.save();
  }
  
  console.log(`Created ${defaultCategories.length} default categories`);
}
