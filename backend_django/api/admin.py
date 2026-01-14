from django.contrib import admin
from .models import Category, Question, QuizResult, UserProfile

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('title', 'category_id', 'created_at')
    search_fields = ('title', 'category_id')

@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ('question_id', 'category', 'correct_index', 'created_at')
    search_fields = ('question_id', 'text')

@admin.register(QuizResult)
class QuizResultAdmin(admin.ModelAdmin):
    list_display = ('user', 'category', 'score', 'total', 'finished_at')
    list_filter = ('category',)

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user_name', 'firebase_uid', 'created_at')
    search_fields = ('user_name', 'firebase_uid')
