from rest_framework import viewsets, status, permissions
from rest_framework.response import Response
from rest_framework.decorators import action, api_view, permission_classes
from django.shortcuts import get_object_or_404
from .models import Category, Question, QuizResult, UserProfile
from .serializers import CategorySerializer, QuestionSerializer, PublicQuestionSerializer, QuizResultSerializer
from rest_framework.views import APIView
from django.db.models import Avg


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by('title')
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAdminUser()]
        return [permissions.AllowAny()]


class QuestionViewSet(viewsets.ModelViewSet):
    queryset = Question.objects.all().order_by('-created_at')
    serializer_class = QuestionSerializer

    def get_serializer_class(self):
        # If admin or safe method, expose full; otherwise hide correct_index
        user = getattr(self.request, 'user', None)
        if self.request.method in ('GET',) and not (user and user.is_staff):
            return PublicQuestionSerializer
        return QuestionSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAdminUser()]
        return [permissions.AllowAny()]


class SubmitQuizAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user_profile = request.user
        data = request.data
        category_id = data.get('category_id')
        score = data.get('score')
        total = data.get('total')

        if category_id is None or score is None or total is None:
            return Response({'error': 'category_id, score and total are required'}, status=status.HTTP_400_BAD_REQUEST)

        category = get_object_or_404(Category, category_id=category_id)

        try:
            score = int(score)
            total = int(total)
        except (ValueError, TypeError):
            return Response({'error': 'score and total must be integers'}, status=status.HTTP_400_BAD_REQUEST)

        if score < 0 or score > total:
            return Response({'error': 'Invalid score'}, status=status.HTTP_400_BAD_REQUEST)

        result = QuizResult.objects.create(user=user_profile, category=category, score=score, total=total)
        serializer = QuizResultSerializer(result)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class UserHistoryAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user_profile = request.user
        limit = int(request.query_params.get('limit', 100))
        offset = int(request.query_params.get('offset', 0))
        results = QuizResult.objects.filter(user=user_profile).select_related('category').order_by('-finished_at')[offset:offset+limit]
        serializer = QuizResultSerializer(results, many=True)
        return Response(serializer.data)


class LeaderboardAPIView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        category_id = request.query_params.get('category_id')
        limit = int(request.query_params.get('limit', 10))
        qs = QuizResult.objects.all()
        if category_id:
            qs = qs.filter(category__category_id=category_id)

        # naive top by score then earliest finished
        qs = qs.select_related('user', 'category').order_by('-score', 'finished_at')[:limit]
        serializer = QuizResultSerializer(qs, many=True)
        return Response(serializer.data)
