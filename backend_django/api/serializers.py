from rest_framework import serializers
from .models import Category, Question, QuizResult, UserProfile


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ('id', 'category_id', 'title', 'icon', 'created_at')


class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ('id', 'question_id', 'category', 'text', 'choices', 'correct_index', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')


class PublicQuestionSerializer(serializers.ModelSerializer):
    # do not expose correct_index by default
    class Meta:
        model = Question
        fields = ('id', 'question_id', 'category', 'text', 'choices')


class QuizResultSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)

    class Meta:
        model = QuizResult
        fields = ('id', 'user', 'category', 'score', 'total', 'finished_at')
        read_only_fields = ('id', 'finished_at')


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ('id', 'firebase_uid', 'user_name', 'created_at')
        read_only_fields = ('id', 'firebase_uid', 'created_at')
