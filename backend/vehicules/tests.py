import json

from django.test import TestCase

from accounts.models import Role, Utilisateur

from .models import Vehicule


class VehiculesApiTests(TestCase):
    password = "A-secure-test-password-123"

    @classmethod
    def setUpTestData(cls):
        Utilisateur.objects.create_superuser(
            email="admin@example.com",
            password=cls.password,
            nom="Admin",
            prenom="Super",
        )
        Utilisateur.objects.create_user(
            email="chef@example.com",
            password=cls.password,
            nom="Mansour",
            prenom="Yasmine",
            role=Role.objects.get(nom=Role.CHEF_DE_PARC),
        )
        Utilisateur.objects.create_user(
            email="chauffeur@example.com",
            password=cls.password,
            nom="Ben Salem",
            prenom="Amine",
            role=Role.objects.get(nom=Role.CHAUFFEUR),
        )

    def _headers(self, email="chef@example.com"):
        response = self.client.post(
            "/api/v1/auth/login",
            data=json.dumps({"email": email, "password": self.password}),
            content_type="application/json",
        )
        return {"HTTP_AUTHORIZATION": "Bearer " + response.json()["accessToken"]}

    def _payload(self, **overrides):
        body = {
            "matricule": "214 TUN 4821",
            "marque": "Peugeot",
            "modele": "Partner",
            "date": "2024-05-10",
            "disponible": True,
        }
        body.update(overrides)
        return body

    def test_requires_authentication(self):
        response = self.client.get("/api/v1/vehicules")
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["detail"], "Jeton invalide.")

    def test_create_list_filter_and_search_vehicules(self):
        headers = self._headers()
        first = self.client.post(
            "/api/v1/vehicules",
            data=json.dumps(self._payload()),
            content_type="application/json",
            **headers,
        )
        self.assertEqual(first.status_code, 201)
        self.assertEqual(first.json()["matricule"], "214 TUN 4821")

        second = self.client.post(
            "/api/v1/vehicules",
            data=json.dumps(
                self._payload(
                    matricule="198 TUN 1002",
                    marque="Renault",
                    modele="Kangoo",
                    disponible=False,
                )
            ),
            content_type="application/json",
            **headers,
        )
        self.assertEqual(second.status_code, 201)

        all_response = self.client.get("/api/v1/vehicules", **headers)
        self.assertEqual(all_response.status_code, 200)
        self.assertEqual(len(all_response.json()), 2)

        search_response = self.client.get("/api/v1/vehicules?q=renault", **headers)
        self.assertEqual(search_response.status_code, 200)
        self.assertEqual(len(search_response.json()), 1)
        self.assertEqual(search_response.json()[0]["modele"], "Kangoo")

        available_response = self.client.get("/api/v1/vehicules?disponible=true", **headers)
        self.assertEqual(available_response.status_code, 200)
        self.assertEqual(len(available_response.json()), 1)
        self.assertTrue(available_response.json()[0]["disponible"])

        invalid_filter = self.client.get("/api/v1/vehicules?disponible=maybe", **headers)
        self.assertEqual(invalid_filter.status_code, 400)
        self.assertEqual(invalid_filter.json()["detail"], "Filtre disponible invalide.")

    def test_duplicate_matricule_returns_conflict(self):
        headers = self._headers()
        Vehicule.objects.create(**self._payload())
        response = self.client.post(
            "/api/v1/vehicules",
            data=json.dumps(self._payload(matricule="214 tun 4821")),
            content_type="application/json",
            **headers,
        )
        self.assertEqual(response.status_code, 409)
        self.assertEqual(response.json()["detail"], "Matricule déjà utilisé.")

    def test_detail_update_etat_and_delete(self):
        headers = self._headers()
        vehicule = Vehicule.objects.create(**self._payload())

        detail = self.client.get(f"/api/v1/vehicules/{vehicule.pk}", **headers)
        self.assertEqual(detail.status_code, 200)
        self.assertEqual(detail.json()["id"], vehicule.pk)

        etat = self.client.get(f"/api/v1/vehicules/{vehicule.pk}/etat", **headers)
        self.assertEqual(etat.status_code, 200)
        self.assertEqual(etat.json(), {"disponible": True})

        updated = self.client.put(
            f"/api/v1/vehicules/{vehicule.pk}",
            data=json.dumps(self._payload(modele="Expert", disponible=False)),
            content_type="application/json",
            **headers,
        )
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(updated.json()["modele"], "Expert")
        self.assertFalse(updated.json()["disponible"])

        deleted = self.client.delete(f"/api/v1/vehicules/{vehicule.pk}", **headers)
        self.assertEqual(deleted.status_code, 204)

        missing = self.client.get(f"/api/v1/vehicules/{vehicule.pk}", **headers)
        self.assertEqual(missing.status_code, 404)
        self.assertEqual(missing.json()["detail"], "Véhicule introuvable.")

    def test_chauffeur_cannot_mutate_vehicules(self):
        headers = self._headers("chauffeur@example.com")
        vehicule = Vehicule.objects.create(**self._payload())

        self.assertEqual(self.client.get("/api/v1/vehicules", **headers).status_code, 200)
        self.assertEqual(self.client.get(f"/api/v1/vehicules/{vehicule.pk}/etat", **headers).status_code, 200)

        create_response = self.client.post(
            "/api/v1/vehicules",
            data=json.dumps(self._payload(matricule="111 TUN 2222")),
            content_type="application/json",
            **headers,
        )
        self.assertEqual(create_response.status_code, 403)
        self.assertEqual(create_response.json()["detail"], "Accès refusé.")

        delete_response = self.client.delete(f"/api/v1/vehicules/{vehicule.pk}", **headers)
        self.assertEqual(delete_response.status_code, 403)
