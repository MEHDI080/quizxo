import { categoryService, questionService } from './firestoreService';
import { fetchQuestions } from '../services/quizApi';

export async function initializeFirebase(): Promise<void> {
  console.log('🔥 Initializing Firebase...');
  
  try {
    // Check if categories exist - Wrapped in a silent try-catch to avoid app crash on permission errors
    let categories: any[] = [];
    try {
      categories = await categoryService.getAllCategories();
    } catch (error: any) {
      if (error?.code === 'permission-denied' || error?.message?.includes('Missing or insufficient permissions')) {
        console.log('🔒 Firebase permissions denied. Skipping initialization (Client likely not authenticated yet).');
        return;
      }
      throw error;
    }
    
    const desiredCategories = [
      {
        title: 'Culture Générale',
        icon: 'school',
        color: '#3498DB',
        description: 'Questions générales sur divers sujets'
      },
      {
        title: 'Sciences & Nature',
        icon: 'flask',
        color: '#27AE60',
        description: 'Biologie, physique, chimie et astronomie'
      },
      {
        title: 'Informatique',
        icon: 'code',
        color: '#34495E',
        description: 'Programmation et technologies'
      },
      {
        title: 'Histoire',
        icon: 'book',
        color: '#9B59B6',
        description: 'Événements historiques importants'
      },
      {
        title: 'Géographie',
        icon: 'globe',
        color: '#1ABC9C',
        description: 'Pays, capitales et cultures'
      },
      {
        title: 'Sports',
        icon: 'football',
        color: '#E74C3C',
        description: 'Questions sur les sports, les athlètes et les compétitions'
      },
      {
        title: 'Cinéma',
        icon: 'film',
        color: '#E67E22',
        description: 'Films, acteurs et réalisateurs'
      },
      {
        title: 'Musique',
        icon: 'musical-notes',
        color: '#8E44AD',
        description: 'Artistes, genres et histoire musicale'
      },
      {
        title: 'Jeux Vidéo',
        icon: 'game-controller',
        color: '#F39C12',
        description: 'Consoles, jeux et l\'industrie du gaming'
      },
      {
        title: 'Art',
        icon: 'palette',
        color: '#E74C3C',
        description: 'Peinture, sculpture et mouvements artistiques'
      },
      {
        title: 'Animaux',
        icon: 'paw',
        color: '#27AE60',
        description: 'Le règne animal et ses espèces'
      },
      {
        title: 'Mathématiques',
        icon: 'calculator',
        color: '#3498DB',
        description: 'Calculs, équations et théories'
      }
    ];

    const existingByTitle: Record<string, any> = {};
    for (const c of categories) {
      const title = (c as any).title as string;
      if (title) {
        existingByTitle[title] = c;
      }
    }

    const createdCategories: any[] = [];
    for (const desired of desiredCategories) {
      const found = existingByTitle[desired.title];
      if (!found) {
        const id = await categoryService.createCategory(desired);
        const full = { id, ...desired };
        createdCategories.push(full);
        existingByTitle[desired.title] = full;
      }
    }

    const categoriesForQuestions: any[] =
      Object.keys(existingByTitle).length > 0 ? Object.values(existingByTitle) : categories;
    
    const questions = await questionService.getAllQuestions();
    
    if (questions.length === 0) {
      console.log('📝 Importing quiz questions from external API...');
      
      const scienceCategory = categoriesForQuestions.find(cat => (cat as any).title === 'Science');
      const historyCategory = categoriesForQuestions.find(cat => (cat as any).title === 'Histoire');
      const geographyCategory = categoriesForQuestions.find(cat => (cat as any).title === 'Géographie');
      const sportsCategory = categoriesForQuestions.find(cat => (cat as any).title === 'Sports');

      if (scienceCategory) {
        const apiQuestions = await fetchQuestions(17, 10);
        for (const q of apiQuestions) {
          await questionService.createQuestion({
            categoryId: scienceCategory.id,
            question: q.question,
            options: q.options,
            correctAnswer: q.correctAnswer,
            difficulty: q.difficulty,
            type: q.type
          });
        }
      }

      if (historyCategory) {
        const apiQuestions = await fetchQuestions(23, 10);
        for (const q of apiQuestions) {
          await questionService.createQuestion({
            categoryId: historyCategory.id,
            question: q.question,
            options: q.options,
            correctAnswer: q.correctAnswer,
            difficulty: q.difficulty,
            type: q.type
          });
        }
      }

      if (geographyCategory) {
        const apiQuestions = await fetchQuestions(22, 10);
        for (const q of apiQuestions) {
          await questionService.createQuestion({
            categoryId: geographyCategory.id,
            question: q.question,
            options: q.options,
            correctAnswer: q.correctAnswer,
            difficulty: q.difficulty,
            type: q.type
          });
        }
      }

      if (sportsCategory) {
        const apiQuestions = await fetchQuestions(21, 10);
        for (const q of apiQuestions) {
          await questionService.createQuestion({
            categoryId: sportsCategory.id,
            question: q.question,
            options: q.options,
            correctAnswer: q.correctAnswer,
            difficulty: q.difficulty,
            type: q.type
          });
        }
      }

      console.log('✅ Imported quiz questions from external API into Firebase');
    } else {
      console.log(`📁 Found ${questions.length} existing questions`);
    }
    
    console.log('✅ Firebase initialization completed!');
    
  } catch (error) {
    console.error('❌ Firebase initialization failed:', error);
  }
}
