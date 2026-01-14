import { QuizQuestion } from '../types/quiz';

// Open Trivia Database API Configuration
const API_BASE_URL = 'https://opentdb.com';

// Mapping des catégories Open Trivia DB vers nos catégories
export const API_CATEGORIES = {
  9: 'General Knowledge',
  10: 'Entertainment: Books',
  11: 'Entertainment: Film',
  12: 'Entertainment: Music',
  13: 'Entertainment: Musicals & Theatres',
  14: 'Entertainment: Television',
  15: 'Entertainment: Video Games',
  16: 'Entertainment: Board Games',
  17: 'Science & Nature',
  18: 'Science: Computers',
  19: 'Science: Mathematics',
  20: 'Mythology',
  21: 'Sports',
  22: 'Geography',
  23: 'History',
  24: 'Politics',
  25: 'Art',
  26: 'Celebrities',
  27: 'Animals',
  28: 'Vehicles',
  29: 'Entertainment: Comics',
  30: 'Science: Gadgets',
  31: 'Entertainment: Japanese Anime & Manga',
  32: 'Entertainment: Cartoon & Animations',
} as const;

// Interface pour la réponse de l'API
interface APIResponse {
  response_code: number;
  results: APIQuestion[];
}

interface APIQuestion {
  category: string;
  type: 'multiple' | 'boolean';
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
}

// Cache local pour éviter les appels répétés
const questionCache = new Map<string, QuizQuestion[]>();

// Fonction pour décoder les caractères HTML de l'API
const decodeHTML = (text: string): string => {
  // D'abord décoder les caractères URL
  let decoded = decodeURIComponent(text);
  
  // Ensuite remplacer les entités HTML courantes
  return decoded
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&eacute;/g, "é")
    .replace(/&egrave;/g, "è")
    .replace(/&ecirc;/g, "ê")
    .replace(/&agrave;/g, "à")
    .replace(/&ccedil;/g, "ç")
    .replace(/&uuml;/g, "ü")
    .replace(/&euml;/g, "ë")
    .replace(/&iuml;/g, "ï")
    .replace(/&ouml;/g, "ö")
    .replace(/&auml;/g, "ä")
    .replace(/&ucirc;/g, "û")
    .replace(/&ocirc;/g, "ô")
    .replace(/&acirc;/g, "â")
    .replace(/&deg;/g, "°")
    .replace(/&nbsp;/g, " ")
    .replace(/&#\d+;/g, (match) => {
      // Convertir les entités numériques
      const num = parseInt(match.slice(2, -1));
      return String.fromCharCode(num);
    });
};

// Fonction pour convertir les questions de l'API vers notre format
const convertAPIQuestion = (apiQuestion: APIQuestion): QuizQuestion => {
  const allAnswers = [...apiQuestion.incorrect_answers, apiQuestion.correct_answer]
    .map(answer => decodeHTML(answer))
    .sort(() => Math.random() - 0.5); // Mélanger les réponses

  return {
    id: Math.random().toString(36).substr(2, 9),
    question: decodeHTML(apiQuestion.question),
    options: allAnswers,
    correctAnswer: decodeHTML(apiQuestion.correct_answer),
    category: apiQuestion.category,
    difficulty: apiQuestion.difficulty,
    type: apiQuestion.type,
  };
};

// Récupérer les catégories disponibles
export const fetchCategories = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api_category.php`);
    const data = await response.json();
    return data.trivia_categories;
  } catch (error) {
    console.error('Erreur lors de la récupération des catégories:', error);
    return [];
  }
};

// Récupérer les questions par catégorie
export const fetchQuestions = async (
  categoryId: number,
  amount: number = 10,
  difficulty?: 'easy' | 'medium' | 'hard',
  type?: 'multiple' | 'boolean'
): Promise<QuizQuestion[]> => {
  // Créer une clé de cache
  const cacheKey = `${categoryId}-${amount}-${difficulty || 'all'}-${type || 'all'}`;
  
  // Vérifier si les questions sont déjà en cache
  if (questionCache.has(cacheKey)) {
    return questionCache.get(cacheKey)!;
  }

  try {
    // Construire l'URL de l'API
    let url = `${API_BASE_URL}/api.php?amount=${amount}&category=${categoryId}`;
    
    if (difficulty) {
      url += `&difficulty=${difficulty}`;
    }
    
    if (type) {
      url += `&type=${type}`;
    }

    // Ne pas encoder l'URL, l'API gère ça automatiquement
    const response = await fetch(url);
    const data: APIResponse = await response.json();

    if (data.response_code !== 0) {
      throw new Error(`API Error: ${data.response_code}`);
    }

    // Convertir les questions au format de notre app
    const convertedQuestions = data.results.map(convertAPIQuestion);

    // Mettre en cache
    questionCache.set(cacheKey, convertedQuestions);

    return convertedQuestions;
  } catch (error) {
    console.error('Erreur lors de la récupération des questions:', error);
    
    // En cas d'erreur, retourner des questions par défaut
    return getDefaultQuestions();
  }
};

// Questions par défaut en cas d'erreur API
const getDefaultQuestions = (): QuizQuestion[] => [
  {
    id: '1',
    question: 'Quelle est la capitale de la France ?',
    options: ['Londres', 'Berlin', 'Paris', 'Madrid'],
    correctAnswer: 'Paris',
    category: 'Géographie',
    difficulty: 'easy',
    type: 'multiple',
  },
  {
    id: '2',
    question: '2 + 2 = ?',
    options: ['3', '4', '5', '6'],
    correctAnswer: '4',
    category: 'Mathématiques',
    difficulty: 'easy',
    type: 'multiple',
  },
];

// Vider le cache
export const clearCache = () => {
  questionCache.clear();
};

// Obtenir des statistiques sur le cache
export const getCacheStats = () => {
  return {
    size: questionCache.size,
    keys: Array.from(questionCache.keys()),
  };
};
