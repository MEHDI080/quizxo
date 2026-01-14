from django.core.management.base import BaseCommand
from api.models import Category, Question


class Command(BaseCommand):
    help = 'Seed database with categories and questions for QuizXO'

    def handle(self, *args, **options):
        self.stdout.write('Seeding categories and questions...')

        categories = [
            { 'category_id': 'sport', 'title': 'Sport', 'icon': 'trophy' },
            { 'category_id': 'education', 'title': 'Éducation', 'icon': 'school' },
            { 'category_id': 'history', 'title': 'Histoire', 'icon': 'book' },
            { 'category_id': 'geo', 'title': 'Géographie', 'icon': 'globe' },
            { 'category_id': 'science', 'title': 'Science', 'icon': 'flask' },
            { 'category_id': 'cinema', 'title': 'Cinéma', 'icon': 'film' },
            { 'category_id': 'programming', 'title': 'Programmation', 'icon': 'code' },
            { 'category_id': 'art', 'title': 'Art', 'icon': 'color' },
        ]

        questions = [
            { 'question_id': 'sport-1', 'category_id': 'sport', 'text': 'Combien de joueurs y a-t-il dans une équipe de football (sur le terrain) ?', 'choices': ['9','10','11','12'], 'correct_index': 2 },
            { 'question_id': 'sport-2', 'category_id': 'sport', 'text': 'Quel sport utilise une raquette et un volant ?', 'choices': ['Tennis','Badminton','Squash','Ping-pong'], 'correct_index': 1 },
            { 'question_id': 'sport-3', 'category_id': 'sport', 'text': 'Combien de points vaut un panier à 3 points au basket ?', 'choices': ['1','2','3','4'], 'correct_index': 2 },
            { 'question_id': 'sport-4', 'category_id': 'sport', 'text': 'Quelle compétition est appelée « Grand Chelem » au tennis ?', 'choices': ['4 tournois majeurs','2 tournois majeurs','6 tournois','10 tournois'], 'correct_index': 0 },
            { 'question_id': 'sport-5', 'category_id': 'sport', 'text': 'Dans quel sport trouve-t-on une « mêlée » ?', 'choices': ['Rugby','Handball','Volleyball','Baseball'], 'correct_index': 0 },
            { 'question_id': 'education-1', 'category_id': 'education', 'text': 'Combien de continents y a-t-il sur Terre (modèle 7 continents) ?', 'choices': ['5','6','7','8'], 'correct_index': 2 },
            { 'question_id': 'education-2', 'category_id': 'education', 'text': "Quelle est la formule chimique de l'eau ?", 'choices': ['CO2','H2O','O2','NaCl'], 'correct_index': 1 },
            { 'question_id': 'education-3', 'category_id': 'education', 'text': 'Quel est le résultat de 7 × 8 ?', 'choices': ['54','56','58','64'], 'correct_index': 1 },
            { 'question_id': 'education-4', 'category_id': 'education', 'text': 'Quel organe pompe le sang dans le corps ?', 'choices': ['Le poumon','Le cerveau','Le cœur','Le foie'], 'correct_index': 2 },
            { 'question_id': 'education-5', 'category_id': 'education', 'text': 'Quel est le contraire de « rapide » ?', 'choices': ['Lent','Fort','Dur','Large'], 'correct_index': 0 },
            { 'question_id': 'history-1', 'category_id': 'history', 'text': 'Qui était le premier président des États-Unis ?', 'choices': ['Abraham Lincoln','George Washington','John Adams','Thomas Jefferson'], 'correct_index': 1 },
            { 'question_id': 'history-2', 'category_id': 'history', 'text': 'En quelle année a commencé la Seconde Guerre mondiale ?', 'choices': ['1914','1939','1945','1961'], 'correct_index': 1 },
            { 'question_id': 'history-3', 'category_id': 'history', 'text': 'Quelle civilisation a construit les pyramides de Gizeh ?', 'choices': ['Romaine','Grecque','Égyptienne','Maya'], 'correct_index': 2 },
            { 'question_id': 'history-4', 'category_id': 'history', 'text': 'Qui a peint la Joconde ?', 'choices': ['Van Gogh','Léonard de Vinci','Picasso','Monet'], 'correct_index': 1 },
            { 'question_id': 'history-5', 'category_id': 'history', 'text': 'La Révolution française a débuté en…', 'choices': ['1492','1789','1815','1918'], 'correct_index': 1 },
            { 'question_id': 'geo-1', 'category_id': 'geo', 'text': 'Quelle est la plus grande planète du système solaire ?', 'choices': ['Mars','Jupiter','Saturne','Neptune'], 'correct_index': 1 },
            { 'question_id': 'geo-2', 'category_id': 'geo', 'text': 'Quelle est la capitale du Japon ?', 'choices': ['Tokyo','Kyoto','Osaka','Séoul'], 'correct_index': 0 },
            { 'question_id': 'geo-3', 'category_id': 'geo', 'text': "Quel océan borde la côte ouest de l'Afrique ?", 'choices': ['Atlantique','Pacifique','Indien','Arctique'], 'correct_index': 0 },
            { 'question_id': 'geo-4', 'category_id': 'geo', 'text': 'Quel pays a la plus grande superficie ?', 'choices': ['Canada','Chine','Russie','États-Unis'], 'correct_index': 2 },
            { 'question_id': 'geo-5', 'category_id': 'geo', 'text': 'Le Sahara est principalement situé sur quel continent ?', 'choices': ['Asie','Afrique','Europe','Amérique du Sud'], 'correct_index': 1 },
            { 'question_id': 'science-1', 'category_id': 'science', 'text': 'Quelle planète est surnommée la planète rouge ?', 'choices': ['Vénus','Mars','Jupiter','Mercure'], 'correct_index': 1 },
            { 'question_id': 'science-2', 'category_id': 'science', 'text': 'Quel gaz les plantes absorbent-elles principalement ?', 'choices': ['Oxygène','Azote','CO2','Hydrogène'], 'correct_index': 2 },
            { 'question_id': 'science-3', 'category_id': 'science', 'text': 'À quelle température l\'eau bout-elle (au niveau de la mer) ?', 'choices': ['90°C','100°C','110°C','80°C'], 'correct_index': 1 },
            { 'question_id': 'science-4', 'category_id': 'science', 'text': 'Quel est l\'organe principal de la respiration ?', 'choices': ['Le cœur','Les poumons','Le foie','Les reins'], 'correct_index': 1 },
            { 'question_id': 'science-5', 'category_id': 'science', 'text': 'Quel est le symbole chimique du fer ?', 'choices': ['Fe','F','Ir','Fr'], 'correct_index': 0 },
            { 'question_id': 'cinema-1', 'category_id': 'cinema', 'text': 'Quel est le métier de la personne qui réalise un film ?', 'choices': ['Le monteur','Le réalisateur','Le producteur','Le scénariste'], 'correct_index': 1 },
            { 'question_id': 'cinema-2', 'category_id': 'cinema', 'text': 'Les Oscars sont principalement une cérémonie de quel pays ?', 'choices': ['France','États-Unis','Japon','Italie'], 'correct_index': 1 },
            { 'question_id': 'cinema-3', 'category_id': 'cinema', 'text': 'Comment s\'appelle le texte écrit d\'un film ?', 'choices': ['Storyboard','Scénario','Casting','Montage'], 'correct_index': 1 },
            { 'question_id': 'cinema-4', 'category_id': 'cinema', 'text': 'Quel format est souvent associé aux films d\'animation ?', 'choices': ['2D/3D','RAW','PDF','CSV'], 'correct_index': 0 },
            { 'question_id': 'cinema-5', 'category_id': 'cinema', 'text': 'Quel est le festival de cinéma célèbre en France ?', 'choices': ['Cannes','Berlin','Venise','Toronto'], 'correct_index': 0 },
            { 'question_id': 'programming-1', 'category_id': 'programming', 'text': 'Quel langage est souvent utilisé avec React Native ?', 'choices': ['TypeScript','PHP','Ruby','C'], 'correct_index': 0 },
            { 'question_id': 'programming-2', 'category_id': 'programming', 'text': 'Que signifie API ?', 'choices': ['Application Programming Interface','Advanced Program Internet','Array Pointer Index','Access Private Input'], 'correct_index': 0 },
            { 'question_id': 'programming-3', 'category_id': 'programming', 'text': 'Quel symbole commence généralement un commentaire en JavaScript ?', 'choices': ['//','##','<!--','\\'], 'correct_index': 0 },
            { 'question_id': 'programming-4', 'category_id': 'programming', 'text': 'Quel outil sert à versionner le code ?', 'choices': ['Git','Figma','Excel','Photoshop'], 'correct_index': 0 },
            { 'question_id': 'programming-5', 'category_id': 'programming', 'text': 'Dans une app, qu\'est-ce qu\'un "bug" ?', 'choices': ['Une fonctionnalité','Une erreur','Un style','Un serveur'], 'correct_index': 1 },
            { 'question_id': 'art-1', 'category_id': 'art', 'text': 'Quel outil est souvent utilisé pour peindre ?', 'choices': ['Un pinceau','Une clé','Un marteau','Une fourchette'], 'correct_index': 0 },
            { 'question_id': 'art-2', 'category_id': 'art', 'text': 'La Joconde est une œuvre de quel artiste ?', 'choices': ['Léonard de Vinci','Picasso','Monet','Van Gogh'], 'correct_index': 0 },
            { 'question_id': 'art-3', 'category_id': 'art', 'text': 'Quelle couleur obtient-on en mélangeant bleu et jaune ?', 'choices': ['Vert','Violet','Orange','Rouge'], 'correct_index': 0 },
            { 'question_id': 'art-4', 'category_id': 'art', 'text': 'Quel style artistique est associé à Claude Monet ?', 'choices': ['Impressionnisme','Cubisme','Surréalisme','Baroque'], 'correct_index': 0 },
            { 'question_id': 'art-5', 'category_id': 'art', 'text': 'Comment appelle-t-on une sculpture en pierre ?', 'choices': ['Gravure','Statue','Roman','Affiche'], 'correct_index': 1 },
        ]

        # create categories
        for cat in categories:
            obj, created = Category.objects.get_or_create(category_id=cat['category_id'], defaults={'title': cat['title'], 'icon': cat.get('icon', '')})
            if created:
                self.stdout.write(f"Created category {obj.category_id}")

        # create questions
        for q in questions:
            try:
                category = Category.objects.get(category_id=q['category_id'])
            except Category.DoesNotExist:
                self.stdout.write(self.style.ERROR(f"Category {q['category_id']} not found for question {q['question_id']}"))
                continue

            obj, created = Question.objects.get_or_create(
                question_id=q['question_id'],
                defaults={
                    'category': category,
                    'text': q['text'],
                    'choices': q['choices'],
                    'correct_index': q['correct_index'],
                }
            )
            if created:
                self.stdout.write(f"Created question {obj.question_id}")

        self.stdout.write(self.style.SUCCESS('Seeding completed'))
