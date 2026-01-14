import prisma from "./config/database";
import { connectDatabase, disconnectDatabase } from "./config/database";

const categories = [
  { categoryId: "sport", title: "Sport", icon: "trophy" },
  { categoryId: "education", title: "Éducation", icon: "school" },
  { categoryId: "history", title: "Histoire", icon: "book" },
  { categoryId: "geo", title: "Géographie", icon: "globe" },
  { categoryId: "science", title: "Science", icon: "flask" },
  { categoryId: "cinema", title: "Cinéma", icon: "film" },
  { categoryId: "programming", title: "Programmation", icon: "code" },
  { categoryId: "art", title: "Art", icon: "color" },
];

const questions = [
  {
    questionId: "sport-1",
    categoryId: "sport",
    text: "Combien de joueurs y a-t-il dans une équipe de football (sur le terrain) ?",
    choices: ["9", "10", "11", "12"],
    correctIndex: 2,
  },
  {
    questionId: "sport-2",
    categoryId: "sport",
    text: "Quel sport utilise une raquette et un volant ?",
    choices: ["Tennis", "Badminton", "Squash", "Ping-pong"],
    correctIndex: 1,
  },
  {
    questionId: "sport-3",
    categoryId: "sport",
    text: "Combien de points vaut un panier à 3 points au basket ?",
    choices: ["1", "2", "3", "4"],
    correctIndex: 2,
  },
  {
    questionId: "sport-4",
    categoryId: "sport",
    text: "Quelle compétition est appelée « Grand Chelem » au tennis ?",
    choices: ["4 tournois majeurs", "2 tournois majeurs", "6 tournois", "10 tournois"],
    correctIndex: 0,
  },
  {
    questionId: "sport-5",
    categoryId: "sport",
    text: "Dans quel sport trouve-t-on une « mêlée » ?",
    choices: ["Rugby", "Handball", "Volleyball", "Baseball"],
    correctIndex: 0,
  },
  {
    questionId: "education-1",
    categoryId: "education",
    text: "Combien de continents y a-t-il sur Terre (modèle 7 continents) ?",
    choices: ["5", "6", "7", "8"],
    correctIndex: 2,
  },
  {
    questionId: "education-2",
    categoryId: "education",
    text: "Quelle est la formule chimique de l'eau ?",
    choices: ["CO2", "H2O", "O2", "NaCl"],
    correctIndex: 1,
  },
  {
    questionId: "education-3",
    categoryId: "education",
    text: "Quel est le résultat de 7 × 8 ?",
    choices: ["54", "56", "58", "64"],
    correctIndex: 1,
  },
  {
    questionId: "education-4",
    categoryId: "education",
    text: "Quel organe pompe le sang dans le corps ?",
    choices: ["Le poumon", "Le cerveau", "Le cœur", "Le foie"],
    correctIndex: 2,
  },
  {
    questionId: "education-5",
    categoryId: "education",
    text: "Quel est le contraire de « rapide » ?",
    choices: ["Lent", "Fort", "Dur", "Large"],
    correctIndex: 0,
  },
  {
    questionId: "history-1",
    categoryId: "history",
    text: "Qui était le premier président des États-Unis ?",
    choices: ["Abraham Lincoln", "George Washington", "John Adams", "Thomas Jefferson"],
    correctIndex: 1,
  },
  {
    questionId: "history-2",
    categoryId: "history",
    text: "En quelle année a commencé la Seconde Guerre mondiale ?",
    choices: ["1914", "1939", "1945", "1961"],
    correctIndex: 1,
  },
  {
    questionId: "history-3",
    categoryId: "history",
    text: "Quelle civilisation a construit les pyramides de Gizeh ?",
    choices: ["Romaine", "Grecque", "Égyptienne", "Maya"],
    correctIndex: 2,
  },
  {
    questionId: "history-4",
    categoryId: "history",
    text: "Qui a peint la Joconde ?",
    choices: ["Van Gogh", "Léonard de Vinci", "Picasso", "Monet"],
    correctIndex: 1,
  },
  {
    questionId: "history-5",
    categoryId: "history",
    text: "La Révolution française a débuté en…",
    choices: ["1492", "1789", "1815", "1918"],
    correctIndex: 1,
  },
  {
    questionId: "geo-1",
    categoryId: "geo",
    text: "Quelle est la plus grande planète du système solaire ?",
    choices: ["Mars", "Jupiter", "Saturne", "Neptune"],
    correctIndex: 1,
  },
  {
    questionId: "geo-2",
    categoryId: "geo",
    text: "Quelle est la capitale du Japon ?",
    choices: ["Tokyo", "Kyoto", "Osaka", "Séoul"],
    correctIndex: 0,
  },
  {
    questionId: "geo-3",
    categoryId: "geo",
    text: "Quel océan borde la côte ouest de l'Afrique ?",
    choices: ["Atlantique", "Pacifique", "Indien", "Arctique"],
    correctIndex: 0,
  },
  {
    questionId: "geo-4",
    categoryId: "geo",
    text: "Quel pays a la plus grande superficie ?",
    choices: ["Canada", "Chine", "Russie", "États-Unis"],
    correctIndex: 2,
  },
  {
    questionId: "geo-5",
    categoryId: "geo",
    text: "Le Sahara est principalement situé sur quel continent ?",
    choices: ["Asie", "Afrique", "Europe", "Amérique du Sud"],
    correctIndex: 1,
  },
  {
    questionId: "science-1",
    categoryId: "science",
    text: "Quelle planète est surnommée la planète rouge ?",
    choices: ["Vénus", "Mars", "Jupiter", "Mercure"],
    correctIndex: 1,
  },
  {
    questionId: "science-2",
    categoryId: "science",
    text: "Quel gaz les plantes absorbent-elles principalement ?",
    choices: ["Oxygène", "Azote", "CO2", "Hydrogène"],
    correctIndex: 2,
  },
  {
    questionId: "science-3",
    categoryId: "science",
    text: "À quelle température l'eau bout-elle (au niveau de la mer) ?",
    choices: ["90°C", "100°C", "110°C", "80°C"],
    correctIndex: 1,
  },
  {
    questionId: "science-4",
    categoryId: "science",
    text: "Quel est l'organe principal de la respiration ?",
    choices: ["Le cœur", "Les poumons", "Le foie", "Les reins"],
    correctIndex: 1,
  },
  {
    questionId: "science-5",
    categoryId: "science",
    text: "Quel est le symbole chimique du fer ?",
    choices: ["Fe", "F", "Ir", "Fr"],
    correctIndex: 0,
  },
  {
    questionId: "cinema-1",
    categoryId: "cinema",
    text: "Quel est le métier de la personne qui réalise un film ?",
    choices: ["Le monteur", "Le réalisateur", "Le producteur", "Le scénariste"],
    correctIndex: 1,
  },
  {
    questionId: "cinema-2",
    categoryId: "cinema",
    text: "Les Oscars sont principalement une cérémonie de quel pays ?",
    choices: ["France", "États-Unis", "Japon", "Italie"],
    correctIndex: 1,
  },
  {
    questionId: "cinema-3",
    categoryId: "cinema",
    text: "Comment s'appelle le texte écrit d'un film ?",
    choices: ["Storyboard", "Scénario", "Casting", "Montage"],
    correctIndex: 1,
  },
  {
    questionId: "cinema-4",
    categoryId: "cinema",
    text: "Quel format est souvent associé aux films d'animation ?",
    choices: ["2D/3D", "RAW", "PDF", "CSV"],
    correctIndex: 0,
  },
  {
    questionId: "cinema-5",
    categoryId: "cinema",
    text: "Quel est le festival de cinéma célèbre en France ?",
    choices: ["Cannes", "Berlin", "Venise", "Toronto"],
    correctIndex: 0,
  },
  {
    questionId: "programming-1",
    categoryId: "programming",
    text: "Quel langage est souvent utilisé avec React Native ?",
    choices: ["TypeScript", "PHP", "Ruby", "C"],
    correctIndex: 0,
  },
  {
    questionId: "programming-2",
    categoryId: "programming",
    text: "Que signifie API ?",
    choices: ["Application Programming Interface", "Advanced Program Internet", "Array Pointer Index", "Access Private Input"],
    correctIndex: 0,
  },
  {
    questionId: "programming-3",
    categoryId: "programming",
    text: "Quel symbole commence généralement un commentaire en JavaScript ?",
    choices: ["//", "##", "<!--", "\\\\"],
    correctIndex: 0,
  },
  {
    questionId: "programming-4",
    categoryId: "programming",
    text: "Quel outil sert à versionner le code ?",
    choices: ["Git", "Figma", "Excel", "Photoshop"],
    correctIndex: 0,
  },
  {
    questionId: "programming-5",
    categoryId: "programming",
    text: "Dans une app, qu'est-ce qu'un \"bug\" ?",
    choices: ["Une fonctionnalité", "Une erreur", "Un style", "Un serveur"],
    correctIndex: 1,
  },
  {
    questionId: "art-1",
    categoryId: "art",
    text: "Quel outil est souvent utilisé pour peindre ?",
    choices: ["Un pinceau", "Une clé", "Un marteau", "Une fourchette"],
    correctIndex: 0,
  },
  {
    questionId: "art-2",
    categoryId: "art",
    text: "La Joconde est une œuvre de quel artiste ?",
    choices: ["Léonard de Vinci", "Picasso", "Monet", "Van Gogh"],
    correctIndex: 0,
  },
  {
    questionId: "art-3",
    categoryId: "art",
    text: "Quelle couleur obtient-on en mélangeant bleu et jaune ?",
    choices: ["Vert", "Violet", "Orange", "Rouge"],
    correctIndex: 0,
  },
  {
    questionId: "art-4",
    categoryId: "art",
    text: "Quel style artistique est associé à Claude Monet ?",
    choices: ["Impressionnisme", "Cubisme", "Surréalisme", "Baroque"],
    correctIndex: 0,
  },
  {
    questionId: "art-5",
    categoryId: "art",
    text: "Comment appelle-t-on une sculpture en pierre ?",
    choices: ["Gravure", "Statue", "Roman", "Affiche"],
    correctIndex: 1,
  },
];

async function seed() {
  try {
    await connectDatabase();

    console.log('🌱 Starting database seed...');

    console.log('📦 Clearing existing data...');
    await prisma.quizResult.deleteMany();
    await prisma.question.deleteMany();
    await prisma.category.deleteMany();
    await prisma.user.deleteMany();

    console.log('📝 Creating categories...');
    const createdCategories = await Promise.all(
      categories.map((cat) =>
        prisma.category.create({
          data: cat,
        })
      )
    );
    console.log(`✅ Created ${createdCategories.length} categories`);

    console.log('❓ Creating questions...');
    for (const question of questions) {
      const category = createdCategories.find((c) => c.categoryId === question.categoryId);
      if (category) {
        await prisma.question.create({
          data: {
            questionId: question.questionId,
            categoryId: category.id,
            text: question.text,
            choices: question.choices,
            correctIndex: question.correctIndex,
          },
        });
      }
    }
    console.log(`✅ Created ${questions.length} questions`);

    console.log('✅ Database seeded successfully!');
    
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    await disconnectDatabase();
    process.exit(1);
  }
}

seed();
