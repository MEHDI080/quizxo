# QuizXO Backend API

Backend API pour l'application QuizXO - Mini Quiz Game

## 🚀 Technologies

- **Node.js** + **Express** (TypeScript)
- **Prisma** (ORM)
- **MongoDB** (Base de données)
- **JWT** (Authentification)
- **bcrypt** (Hachage mots de passe)
- **Redis** (Cache/Sessions)

## 📦 Installation

```bash
cd backend
npm install
```

## ⚙️ Configuration

1. Copier `.env.example` vers `.env`:
```bash
cp .env.example .env
```

2. Configurer les variables d'environnement dans `.env`:
```env
DATABASE_URL="mongodb+srv://username:password@cluster.mongodb.net/quizxo"
JWT_SECRET="your-secret-key"
REDIS_URL="redis://localhost:6379"
PORT=5000
```

## 🗄️ Base de Données

### Générer Prisma Client
```bash
npm run prisma:generate
```

### Pousser le schéma vers MongoDB
```bash
npm run prisma:push
```

### Seed (Insérer données initiales)
```bash
npm run seed
```

## 🏃 Démarrage

### Mode Développement
```bash
npm run dev
```

### Mode Production
```bash
npm run build
npm start
```

## 📡 API Endpoints

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/auth/me` - Profil utilisateur (protégé)
- `POST /api/auth/logout` - Déconnexion (protégé)

### Catégories
- `GET /api/categories` - Liste des catégories
- `GET /api/categories/:id` - Détails catégorie

### Questions
- `GET /api/questions` - Toutes les questions
- `GET /api/questions/category/:categoryId` - Questions par catégorie

### Quiz
- `POST /api/quiz/submit` - Soumettre résultat (protégé)
- `GET /api/quiz/history` - Historique utilisateur (protégé)
- `GET /api/quiz/leaderboard` - Classement global

### Health Check
- `GET /api/health` - Vérifier l'état de l'API

## 🔐 Authentification

Utiliser le token JWT dans le header:
```
Authorization: Bearer <token>
```

## 📝 Structure du Projet

```
backend/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── routes/
│   ├── utils/
│   ├── app.ts
│   ├── server.ts
│   └── seed.ts
├── .env.example
├── package.json
└── tsconfig.json
```

## 📄 License

MIT
