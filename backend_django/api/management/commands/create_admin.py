import os
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model


class Command(BaseCommand):
    help = 'Create a Django superuser from environment variables (non-interactive)'

    def handle(self, *args, **options):
        User = get_user_model()
        username = os.getenv('DJANGO_ADMIN_USERNAME') or os.getenv('ADMIN_USERNAME') or 'admin'
        email = os.getenv('DJANGO_ADMIN_EMAIL') or os.getenv('ADMIN_EMAIL') or 'admin@example.com'
        password = os.getenv('DJANGO_ADMIN_PASSWORD') or os.getenv('ADMIN_PASSWORD') or None

        if not password:
            self.stdout.write(self.style.ERROR('ADMIN_PASSWORD or DJANGO_ADMIN_PASSWORD env var is required to create admin non-interactively'))
            return

        if User.objects.filter(username=username).exists():
            self.stdout.write(self.style.WARNING(f'User {username} already exists'))
            return

        User.objects.create_superuser(username=username, email=email, password=password)
        self.stdout.write(self.style.SUCCESS(f'Created superuser {username}'))
