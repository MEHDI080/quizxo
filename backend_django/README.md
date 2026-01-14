# Backend Django for QuizXO

This folder contains a minimal Django + Django REST Framework backend scaffold with Firebase Authentication integration (Firebase Admin SDK).

Purpose
- Provide REST API for categories, questions, quiz results and leaderboard.
- Use Firebase Authentication for user login (mobile app sends Firebase ID token in Authorization header).
- Provide Django Admin for admins to manage categories, questions and users.

Quick start (local, dev)

1. Create a Python virtual environment and install requirements

```powershell
cd backend_django
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

2. Provide Firebase service account JSON (create in Firebase console -> Project Settings -> Service accounts)

- Save the JSON file somewhere safe, e.g. `C:\keys\firebase-service-account.json`
- Set environment variable `FIREBASE_CREDENTIALS` to the path

On Windows PowerShell:

```powershell
$env:FIREBASE_CREDENTIALS = 'C:\keys\firebase-service-account.json'
$env:DJANGO_SECRET_KEY = 'replace-with-random-secret'
```

You can also copy `.env.example` to `.env` and use python-dotenv.

3. Run migrations and start server

```powershell
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Non-interactive admin creation
 - You can create a superuser non-interactively using environment variables (useful for CI or quick setup):

```powershell
$env:DJANGO_ADMIN_USERNAME = 'admin'
$env:DJANGO_ADMIN_EMAIL = 'admin@example.com'
$env:DJANGO_ADMIN_PASSWORD = 'strongpassword'
python manage.py create_admin
```

This will create the Django admin user if it doesn't already exist.

API contract (high level)
- All requests that require authentication must include header:
  Authorization: Bearer <FIREBASE_ID_TOKEN>

Endpoints (examples)
- GET /api/categories/  -> list categories
- POST /api/categories/ -> create category (admin)
- GET /api/categories/{id}/questions/ -> list questions for a category
- POST /api/quiz/submit/ -> submit quiz result (authenticated)
- GET /api/quiz/history/ -> get user history (authenticated)
- GET /api/quiz/leaderboard/?category_id=... -> get leaderboard

Admin
- Access Django admin at /admin/ to manage categories, questions and quiz results.

Notes
- This is a minimal scaffold; adapt DB settings for production (Postgres), configure CORS, HTTPS, and CI as needed.
