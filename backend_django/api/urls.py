from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CategoryViewSet, QuestionViewSet, SubmitQuizAPIView, UserHistoryAPIView, LeaderboardAPIView

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'questions', QuestionViewSet, basename='question')

urlpatterns = [
    path('', include(router.urls)),
    path('quiz/submit/', SubmitQuizAPIView.as_view(), name='quiz-submit'),
    path('quiz/history/', UserHistoryAPIView.as_view(), name='quiz-history'),
    path('quiz/leaderboard/', LeaderboardAPIView.as_view(), name='quiz-leaderboard'),
]
