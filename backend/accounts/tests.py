import json

from django.test import TestCase

from .models import Role, Utilisateur


class AuthenticationApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        role = Role.objects.create(nom="Test")
        Utilisateur.objects.create_user(
            email="user@example.com",
            password="A-secure-test-password-123",
            nom="Test",
            prenom="User",
            role=role,
        )

    def test_login_returns_contract_response_and_token(self):
        response = self.client.post(
            "/api/v1/auth/login",
            data=json.dumps({"email": "user@example.com", "password": "A-secure-test-password-123"}),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertTrue(data["accessToken"])
        self.assertEqual(data["user"]["role"]["nom"], "Test")
        self.assertEqual(data["user"]["email"], "user@example.com")

    def test_invalid_credentials_are_rejected(self):
        response = self.client.post(
            "/api/v1/auth/login",
            data=json.dumps({"email": "user@example.com", "password": "wrong"}),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 401)

    def test_logout_revokes_token(self):
        login_response = self.client.post(
            "/api/v1/auth/login",
            data=json.dumps({"email": "user@example.com", "password": "A-secure-test-password-123"}),
            content_type="application/json",
        )
        token = login_response.json()["accessToken"]
        headers = {"HTTP_AUTHORIZATION": "Bearer " + token}

        self.assertEqual(self.client.get("/api/v1/auth/me", **headers).status_code, 200)
        logout_response = self.client.post("/api/v1/auth/logout", **headers)
        self.assertEqual(logout_response.status_code, 204)
        self.assertEqual(logout_response.content, b"")
        self.assertEqual(self.client.get("/api/v1/auth/me", **headers).status_code, 401)
