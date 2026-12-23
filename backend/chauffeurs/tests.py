from django.test import TestCase, override_settings

from accounts.models import Role, Utilisateur

from .models import Chauffeur


@override_settings(PASSWORD_HASHERS=["django.contrib.auth.hashers.MD5PasswordHasher"])
class ChauffeurTests(TestCase):
    url = "/api/v1/chauffeurs"
    password = "Local-Driver!938"
    data = {
        "prenom": "Amine", "nom": "Ben Salem", "email": "amine@example.com",
        "cin": "01234567", "disponible": True, "grade": "Principal", "fonction": "Transport",
    }

    def setUp(self):
        self.admin = self.account(Role.SUPER_ADMIN)
        self.chef = self.account(Role.CHEF_DE_PARC)
        self.headers = self.login(self.admin.email)

    def account(self, role):
        return Utilisateur.objects.create_user(
            email=f"{role}@example.com", password=self.password,
            role=Role.objects.get(nom=role), nom="Test", prenom="Compte",
        )

    def login(self, email):
        response = self.client.post(
            "/api/v1/auth/login", {"email": email, "password": self.password},
            content_type="application/json",
        )
        return {"HTTP_AUTHORIZATION": "Bearer " + response.json()["accessToken"]}

    def create(self, **changes):
        return self.client.post(
            self.url, {**self.data, **changes}, content_type="application/json", **self.headers,
        )

    def test_create_update_and_deactivate(self):
        response = self.create(motDePasse=self.password)
        self.assertEqual(response.status_code, 201)
        driver = response.json()
        self.assertEqual(driver["role"]["nom"], Role.CHAUFFEUR)
        self.assertNotIn("motDePasse", driver)
        self.assertNotIn("password", driver)
        url = f"{self.url}/{driver['id']}"
        self.assertEqual(self.client.get(url, **self.headers).json(), driver)
        token = self.login(driver["email"])
        updated = self.client.put(
            url, {**self.data, "disponible": False, "nom": "Modifié"},
            content_type="application/json", **self.login(self.chef.email),
        )
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(updated.json()["nom"], "Modifié")
        self.assertTrue(updated.json()["actif"])
        self.assertFalse(updated.json()["disponible"])
        self.assertEqual(self.client.get("/api/v1/auth/me", **token).status_code, 200)
        summary = self.client.get("/api/v1/dashboard/summary", **self.headers).json()
        self.assertEqual(summary["chauffeursIndisponibles"], 1)
        self.assertEqual(summary["chauffeursDisponibles"], 0)
        self.assertEqual(self.client.post(url + "/deactivation", **self.headers).status_code, 204)
        self.assertEqual(self.client.get(url, **self.headers).status_code, 404)
        self.assertEqual(self.client.get(self.url, **self.headers).json(), [])
        self.assertFalse(Chauffeur.objects.get(pk=driver["id"]).utilisateur.actif)
        self.assertEqual(self.client.get("/api/v1/auth/me", **token).status_code, 401)
        self.assertEqual(self.client.get("/api/v1/dashboard/summary", **self.headers).json()["totalChauffeurs"], 0)

    def test_filters(self):
        self.create()
        self.create(cin="02222222", email="b@example.com", disponible=False, grade="Autre")
        for params in ({"q": "Amine ben", "grade": "principal", "disponible": "true"}, {"q": "0123"}):
            rows = self.client.get(self.url, params, **self.headers).json()
            self.assertEqual([row["cin"] for row in rows], ["01234567"])
        self.assertEqual(self.client.get(self.url, {"disponible": "invalid"}, **self.headers).status_code, 400)

    def test_complete_existing_driver_without_changing_credentials(self):
        user = self.account(Role.CHAUFFEUR)
        self.headers = self.login(self.chef.email)
        rows = self.client.get(self.url, {"disponible": "false"}, **self.headers).json()
        self.assertEqual(rows[0]["cin"], "")
        result = self.client.put(
            f"{self.url}/{user.pk}", self.data, content_type="application/json", **self.headers,
        )
        self.assertEqual(result.status_code, 200)
        user.refresh_from_db()
        self.assertTrue(user.check_password(self.password))
        self.assertEqual(user.chauffeur.cin, self.data["cin"])

    def test_validation_and_rollback(self):
        for invalid in ({"cin": "123"}, {"email": "bad"}, {"nom": " "}, {"disponible": 0}, {"grade": 5},
                        {"motDePasse": "short"}, {"actif": False}):
            self.assertEqual(self.create(**invalid).status_code, 400)
        self.assertEqual(self.create().status_code, 201)
        self.assertEqual(self.create(email="other@example.com").status_code, 409)
        self.assertFalse(Utilisateur.objects.filter(email="other@example.com").exists())
        self.assertEqual(self.create(cin="87654321", email="AMINE@example.com").status_code, 409)
        self.assertFalse(Utilisateur.objects.get(email=self.data["email"]).has_usable_password())

    def test_access_control(self):
        self.assertEqual(self.client.get(self.url).status_code, 401)
        url = f"{self.url}/{self.admin.pk}"
        self.assertEqual(self.client.post(url + "/deactivation", **self.headers).status_code, 404)
        self.assertEqual(self.client.delete(url, **self.headers).status_code, 405)
        self.headers = self.login(self.chef.email)
        self.assertEqual(self.create(motDePasse=self.password).status_code, 403)
        self.headers = self.login(self.account(Role.CHAUFFEUR).email)
        self.assertEqual(self.create().status_code, 403)
        self.assertEqual(self.client.get(self.url, **self.headers).status_code, 403)
        self.assertEqual(self.client.put(url, **self.headers).status_code, 403)
        self.assertEqual(self.client.post(url + "/deactivation", **self.headers).status_code, 403)

    def test_duplicate_cin_rolls_back_parent_changes_on_update(self):
        first = self.create().json()
        second = self.create(email="second@example.com", cin="87654321").json()
        url = f"{self.url}/{second['id']}"
        response = self.client.put(
            url, {**self.data, "nom": "Autre", "email": "new@example.com", "cin": first["cin"]},
            content_type="application/json", **self.headers,
        )
        self.assertEqual(response.status_code, 409)
        self.assertEqual(self.client.get(url, **self.headers).json(), second)
