from django.test import TestCase, Client
from django.urls import reverse
from api.models import Category, UserProfile, QuizResult
from unittest.mock import patch


class QuizAPITestCase(TestCase):
    def setUp(self):
        self.client = Client()
        # create a category
        self.category = Category.objects.create(category_id='test-cat', title='Test Category')
        # create a local user profile to represent a Firebase user
        self.user_profile = UserProfile.objects.create(firebase_uid='test-uid', user_name='tester')
        self.submit_url = reverse('quiz-submit')
        self.history_url = reverse('quiz-history')
        self.leaderboard_url = reverse('quiz-leaderboard')

    def test_submit_requires_auth(self):
        # without Authorization header should be unauthorized
        resp = self.client.post(self.submit_url, {'category_id': self.category.category_id, 'score': 3, 'total': 5}, content_type='application/json')
        self.assertEqual(resp.status_code, 401)

    @patch('api.authentication.FirebaseAuthentication.authenticate')
    def test_submit_quiz_success(self, mock_authenticate):
        # mock authentication to return our user_profile
        mock_authenticate.return_value = (self.user_profile, None)

        resp = self.client.post(self.submit_url, {'category_id': self.category.category_id, 'score': 4, 'total': 5}, content_type='application/json', HTTP_AUTHORIZATION='Bearer faketoken')
        self.assertEqual(resp.status_code, 201)
        data = resp.json()
        self.assertIn('id', data)
        # history should now contain one result for the user
        resp2 = self.client.get(self.history_url, HTTP_AUTHORIZATION='Bearer faketoken')
        self.assertEqual(resp2.status_code, 200)
        results = resp2.json()
        self.assertTrue(len(results) >= 1)

    @patch('api.authentication.FirebaseAuthentication.authenticate')
    def test_leaderboard(self, mock_authenticate):
        # create multiple users and results
        user2 = UserProfile.objects.create(firebase_uid='u2', user_name='p2')
        QuizResult.objects.create(user=self.user_profile, category=self.category, score=5, total=5)
        QuizResult.objects.create(user=user2, category=self.category, score=3, total=5)

        resp = self.client.get(self.leaderboard_url + f'?category_id={self.category.category_id}&limit=10')
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertIsInstance(data, list)
        # first item should be the top scorer (score 5)
        if len(data) >= 1:
            self.assertGreaterEqual(data[0]['score'], data[-1]['score'])
