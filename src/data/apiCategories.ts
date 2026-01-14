import { fetchCategories, fetchQuestions, API_CATEGORIES } from '../services/quizApi';

// Catégories enrichies avec les icônes et couleurs correspondantes
export const categories = [
  {
    id: '9',
    title: 'Culture Générale',
    icon: 'school',
    color: '#3498DB',
    description: 'Questions générales sur divers sujets',
  },
  {
    id: '17',
    title: 'Sciences & Nature',
    icon: 'flask',
    color: '#27AE60',
    description: 'Biologie, physique, chimie et astronomie',
  },
  {
    id: '18',
    title: 'Informatique',
    icon: 'code',
    color: '#34495E',
    description: 'Programmation et technologies',
  },
  {
    id: '23',
    title: 'Histoire',
    icon: 'book',
    color: '#9B59B6',
    description: 'Événements historiques importants',
  },
  {
    id: '22',
    title: 'Géographie',
    icon: 'globe',
    color: '#1ABC9C',
    description: 'Pays, capitales et cultures',
  },
  {
    id: '21',
    title: 'Sports',
    icon: 'trophy',
    color: '#E74C3C',
    description: 'Football, basketball, tennis et plus',
  },
  {
    id: '11',
    title: 'Cinéma',
    icon: 'film',
    color: '#E67E22',
    description: 'Films, acteurs et réalisateurs',
  },
  {
    id: '12',
    title: 'Musique',
    icon: 'color',
    color: '#8E44AD',
    description: 'Artistes, genres et histoire musicale',
  },
  {
    id: '15',
    title: 'Jeux Vidéo',
    icon: 'game-controller-outline',
    color: '#F39C12',
    description: 'Consoles, jeux et l\'industrie du gaming',
  },
  {
    id: '25',
    title: 'Art',
    icon: 'color-palette-outline',
    color: '#E74C3C',
    description: 'Peinture, sculpture et mouvements artistiques',
  },
  {
    id: '27',
    title: 'Animaux',
    icon: 'paw-outline',
    color: '#27AE60',
    description: 'Le règne animal et ses espèces',
  },
  {
    id: '19',
    title: 'Mathématiques',
    icon: 'calculator-outline',
    color: '#3498DB',
    description: 'Calculs, équations et théories',
  },
];

// Fonction pour charger les catégories dynamiquement depuis l'API
export const loadCategoriesFromAPI = async () => {
  try {
    const apiCategories = await fetchCategories();
    
    // Mapper les catégories de l'API vers notre format
    const mappedCategories = apiCategories.map((cat: any) => ({
      id: cat.id.toString(),
      title: getCategoryDisplayName(cat.name),
      icon: getCategoryIcon(cat.name),
      color: getCategoryColor(cat.name),
      description: getCategoryDescription(cat.name),
    }));

    return mappedCategories;
  } catch (error) {
    console.error('Erreur lors du chargement des catégories:', error);
    return categories; // Retourner les catégories par défaut
  }
};

// Fonction pour obtenir le nom d'affichage en français
const getCategoryDisplayName = (apiName: string): string => {
  const nameMap: Record<string, string> = {
    'General Knowledge': 'Culture Générale',
    'Entertainment: Books': 'Littérature',
    'Entertainment: Film': 'Cinéma',
    'Entertainment: Music': 'Musique',
    'Entertainment: Musicals & Theatres': 'Théâtre & Musicals',
    'Entertainment: Television': 'Télévision',
    'Entertainment: Video Games': 'Jeux Vidéo',
    'Entertainment: Board Games': 'Jeux de Société',
    'Science & Nature': 'Sciences & Nature',
    'Science: Computers': 'Informatique',
    'Science: Mathematics': 'Mathématiques',
    'Mythology': 'Mythologie',
    'Sports': 'Sports',
    'Geography': 'Géographie',
    'History': 'Histoire',
    'Politics': 'Politique',
    'Art': 'Art',
    'Celebrities': 'Célébrités',
    'Animals': 'Animaux',
    'Vehicles': 'Véhicules',
    'Entertainment: Comics': 'Bandes Dessinées',
    'Science: Gadgets': 'Gadgets Technologiques',
    'Entertainment: Japanese Anime & Manga': 'Anime & Manga',
    'Entertainment: Cartoon & Animations': 'Dessins Animés',
  };
  
  return nameMap[apiName] || apiName;
};

// Fonction pour obtenir l'icône appropriée
const getCategoryIcon = (apiName: string): string => {
  const iconMap: Record<string, string> = {
    'General Knowledge': 'school',
    'Entertainment: Books': 'book',
    'Entertainment: Film': 'film',
    'Entertainment: Music': 'musical-notes',
    'Entertainment: Musicals & Theatres': 'theater',
    'Entertainment: Television': 'tv',
    'Entertainment: Video Games': 'game-controller',
    'Entertainment: Board Games': 'dice',
    'Science & Nature': 'flask',
    'Science: Computers': 'code',
    'Science: Mathematics': 'calculator',
    'Mythology': 'thunder',
    'Sports': 'trophy',
    'Geography': 'globe',
    'History': 'book',
    'Politics': 'balance-scale',
    'Art': 'color-palette',
    'Celebrities': 'star',
    'Animals': 'paw',
    'Vehicles': 'car',
    'Entertainment: Comics': 'book-open',
    'Science: Gadgets': 'smartphone',
    'Entertainment: Japanese Anime & Manga': 'eye',
    'Entertainment: Cartoon & Animations': 'brush',
  };
  
  return iconMap[apiName] || 'help-circle';
};

// Fonction pour obtenir la couleur de la catégorie
const getCategoryColor = (apiName: string): string => {
  const colorMap: Record<string, string> = {
    'General Knowledge': '#3498DB',
    'Entertainment: Books': '#9B59B6',
    'Entertainment: Film': '#E67E22',
    'Entertainment: Music': '#8E44AD',
    'Entertainment: Musicals & Theatres': '#E74C3C',
    'Entertainment: Television': '#34495E',
    'Entertainment: Video Games': '#F39C12',
    'Entertainment: Board Games': '#27AE60',
    'Science & Nature': '#27AE60',
    'Science: Computers': '#34495E',
    'Science: Mathematics': '#3498DB',
    'Mythology': '#9B59B6',
    'Sports': '#E74C3C',
    'Geography': '#1ABC9C',
    'History': '#9B59B6',
    'Politics': '#34495E',
    'Art': '#E74C3C',
    'Celebrities': '#F39C12',
    'Animals': '#27AE60',
    'Vehicles': '#34495E',
    'Entertainment: Comics': '#E67E22',
    'Science: Gadgets': '#3498DB',
    'Entertainment: Japanese Anime & Manga': '#E74C3C',
    'Entertainment: Cartoon & Animations': '#F39C12',
  };
  
  return colorMap[apiName] || '#3498DB';
};

// Fonction pour obtenir la description
const getCategoryDescription = (apiName: string): string => {
  const descMap: Record<string, string> = {
    'General Knowledge': 'Questions générales sur divers sujets',
    'Entertainment: Books': 'Romans, auteurs et littérature mondiale',
    'Entertainment: Film': 'Films, acteurs et réalisateurs célèbres',
    'Entertainment: Music': 'Artistes, genres et histoire musicale',
    'Entertainment: Musicals & Theatres': 'Comédies musicales et pièces de théâtre',
    'Entertainment: Television': 'Séries TV, émissions et chaînes',
    'Entertainment: Video Games': 'Consoles, jeux et l\'industrie du gaming',
    'Entertainment: Board Games': 'Jeux de société traditionnels et modernes',
    'Science & Nature': 'Biologie, physique, chimie et astronomie',
    'Science: Computers': 'Programmation, hardware et logiciels',
    'Science: Mathematics': 'Calculs, équations et théories mathématiques',
    'Mythology': 'Mythes grecs, nordiques et autres légendes',
    'Sports': 'Football, basketball, tennis et sports extrêmes',
    'Geography': 'Pays, capitales, montagnes et cultures',
    'History': 'Événements historiques importants',
    'Politics': 'Systèmes politiques et leaders mondiaux',
    'Art': 'Peinture, sculpture et mouvements artistiques',
    'Celebrities': 'Célébrités et personnes célèbres',
    'Animals': 'Le règne animal et ses espèces fascinantes',
    'Vehicles': 'Voitures, avions et moyens de transport',
    'Entertainment: Comics': 'Super-héros et bandes dessinées',
    'Science: Gadgets': 'Gadgets technologiques et innovations',
    'Entertainment: Japanese Anime & Manga': 'Anime japonais et manga',
    'Entertainment: Cartoon & Animations': 'Dessins animés et animation',
  };
  
  return descMap[apiName] || 'Questions sur ce sujet';
};
