from django.db import models


class UserProfile(models.Model):
    firebase_uid = models.CharField(max_length=128, unique=True)
    user_name = models.CharField(max_length=150, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.user_name or self.firebase_uid


class Category(models.Model):
    category_id = models.CharField(max_length=100, unique=True)
    title = models.CharField(max_length=200)
    icon = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class Question(models.Model):
    question_id = models.CharField(max_length=150, unique=True)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='questions')
    text = models.TextField()
    choices = models.JSONField(default=list)
    correct_index = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.text[:50]


class QuizResult(models.Model):
    user = models.ForeignKey(UserProfile, on_delete=models.CASCADE, related_name='quiz_results')
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='quiz_results')
    score = models.IntegerField()
    total = models.IntegerField()
    finished_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user} - {self.category} - {self.score}/{self.total}"
