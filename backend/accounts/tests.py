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
        self.assertEqual(response.json()["detail"], "Identifiants invalides.")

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
        me_after_logout = self.client.get("/api/v1/auth/me", **headers)
        self.assertEqual(me_after_logout.status_code, 401)
        self.assertEqual(me_after_logout.json()["detail"], "Jeton invalide.")


class CreateUtilisateurApiTests(TestCase):
    password = "A-secure-test-password-123"

    @classmethod
    def setUpTestData(cls):
        Utilisateur.objects.create_superuser(
            email="admin@example.com", password=cls.password, nom="Admin", prenom="Super"
        )
        Utilisateur.objects.create_user(
            email="chef@example.com",
            password=cls.password,
            nom="Chef",
            prenom="Parc",
            role=Role.objects.get(nom=Role.CHEF_DE_PARC),
        )

    def _token(self, email):
        response = self.client.post(
            "/api/v1/auth/login",
            data=json.dumps({"email": email, "password": self.password}),
            content_type="application/json",
        )
        return {"HTTP_AUTHORIZATION": "Bearer " + response.json()["accessToken"]}

    def _create(self, headers, **overrides):
        body = {
            "nom": "Ben Salem",
            "prenom": "Amine",
            "email": "amine@example.com",
            "motDePasse": self.password,
            "role": Role.CHAUFFEUR,
        }
        body.update(overrides)
        return self.client.post(
            "/api/v1/utilisateurs", data=json.dumps(body), content_type="application/json", **headers
        )

    def test_superuser_gets_super_admin_role(self):
        self.assertEqual(Utilisateur.objects.get(email="admin@example.com").role.nom, Role.SUPER_ADMIN)

    def test_super_admin_creates_each_role_and_new_user_can_log_in(self):
        headers = self._token("admin@example.com")
        for role in Role.CREATABLE:
            email = role.lower() + "@example.com"
            response = self._create(headers, email=email, role=role)
            self.assertEqual(response.status_code, 201)
            self.assertEqual(response.json()["role"]["nom"], role)
            self.assertNotIn("motDePasse", response.json())
            self.assertEqual(self.client.get("/api/v1/auth/me", **self._token(email)).status_code, 200)

    def test_non_super_admin_is_forbidden(self):
        response = self._create(self._token("chef@example.com"))
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["detail"], "Accès refusé.")

    def test_missing_token_is_rejected(self):
        response = self._create({})
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["detail"], "Jeton invalide.")

    def test_super_admin_role_cannot_be_assigned(self):
        response = self._create(self._token("admin@example.com"), role=Role.SUPER_ADMIN)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["detail"], "Rôle invalide.")

    def test_duplicate_email_is_rejected(self):
        response = self._create(self._token("admin@example.com"), email="CHEF@example.com")
        self.assertEqual(response.status_code, 409)
        self.assertEqual(response.json()["detail"], "Email déjà utilisé.")


class ProfileApiTests(TestCase):
    password = "A-secure-test-password-123"

    @classmethod
    def setUpTestData(cls):
        Utilisateur.objects.create_user(
            email="chauffeur@example.com",
            password=cls.password,
            nom="Ben Salem",
            prenom="Amine",
            role=Role.objects.get(nom=Role.CHAUFFEUR),
        )
        Utilisateur.objects.create_user(
            email="chef@example.com",
            password=cls.password,
            nom="Mansour",
            prenom="Yasmine",
            role=Role.objects.get(nom=Role.CHEF_DE_PARC),
        )

    def _headers(self, email="chauffeur@example.com", password=None):
        response = self.client.post(
            "/api/v1/auth/login",
            data=json.dumps({"email": email, "password": password or self.password}),
            content_type="application/json",
        )
        return {"HTTP_AUTHORIZATION": "Bearer " + response.json()["accessToken"]}

    def _patch(self, body, headers):
        return self.client.patch(
            "/api/v1/auth/me", data=json.dumps(body), content_type="application/json", **headers
        )

    def test_update_profile(self):
        headers = self._headers()
        response = self._patch({"nom": " Trabelsi ", "prenom": "Sami"}, headers)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["nom"], "Trabelsi")
        self.assertEqual(response.json()["prenom"], "Sami")
        self.assertEqual(response.json()["role"]["nom"], Role.CHAUFFEUR)

        self.assertEqual(self._patch({"nom": ""}, headers).status_code, 400)
        self.assertEqual(self._patch({"email": "pas-un-email"}, headers).status_code, 400)
        duplicate = self._patch({"email": "CHEF@example.com"}, headers)
        self.assertEqual(duplicate.status_code, 409)

    def test_change_password(self):
        headers = self._headers()
        url = "/api/v1/auth/me/password"

        wrong = self.client.post(
            url,
            data=json.dumps({"ancienMotDePasse": "faux", "nouveauMotDePasse": "Nouveau-mdp-solide-42"}),
            content_type="application/json",
            **headers,
        )
        self.assertEqual(wrong.status_code, 400)
        self.assertEqual(wrong.json()["detail"], "Mot de passe actuel incorrect.")

        weak = self.client.post(
            url,
            data=json.dumps({"ancienMotDePasse": self.password, "nouveauMotDePasse": "123"}),
            content_type="application/json",
            **headers,
        )
        self.assertEqual(weak.status_code, 400)

        ok = self.client.post(
            url,
            data=json.dumps({"ancienMotDePasse": self.password, "nouveauMotDePasse": "Nouveau-mdp-solide-42"}),
            content_type="application/json",
            **headers,
        )
        self.assertEqual(ok.status_code, 204)
        login = self.client.post(
            "/api/v1/auth/login",
            data=json.dumps({"email": "chauffeur@example.com", "password": "Nouveau-mdp-solide-42"}),
            content_type="application/json",
        )
        self.assertEqual(login.status_code, 200)
