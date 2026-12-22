import json
import shutil
import tempfile

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings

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
        self.assertEqual(etat.json(), {"disponible": True, "etat": "DISPONIBLE"})

        updated = self.client.put(
            f"/api/v1/vehicules/{vehicule.pk}",
            data=json.dumps(self._payload(modele="Expert", disponible=False)),
            content_type="application/json",
            **headers,
        )
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(updated.json()["modele"], "Expert")
        self.assertFalse(updated.json()["disponible"])
        self.assertEqual(updated.json()["etat"], "HORS_SERVICE")

        deleted = self.client.delete(f"/api/v1/vehicules/{vehicule.pk}", **headers)
        self.assertEqual(deleted.status_code, 204)

        missing = self.client.get(f"/api/v1/vehicules/{vehicule.pk}", **headers)
        self.assertEqual(missing.status_code, 404)
        self.assertEqual(missing.json()["detail"], "Véhicule introuvable.")

    def test_etat_drives_disponible_and_filters(self):
        headers = self._headers()
        payload = self._payload(etat="EN_PANNE")
        payload.pop("disponible")
        created = self.client.post(
            "/api/v1/vehicules",
            data=json.dumps(payload),
            content_type="application/json",
            **headers,
        )
        self.assertEqual(created.status_code, 201)
        self.assertEqual(created.json()["etat"], "EN_PANNE")
        self.assertFalse(created.json()["disponible"])

        Vehicule.objects.create(**self._payload(matricule="111 TUN 2222"))

        filtered = self.client.get("/api/v1/vehicules?etat=EN_PANNE", **headers)
        self.assertEqual([v["matricule"] for v in filtered.json()], ["214 TUN 4821"])

        invalid_filter = self.client.get("/api/v1/vehicules?etat=CASSE", **headers)
        self.assertEqual(invalid_filter.status_code, 400)

        invalid_etat = self.client.put(
            f"/api/v1/vehicules/{created.json()['id']}",
            data=json.dumps(self._payload(etat="CASSE")),
            content_type="application/json",
            **headers,
        )
        self.assertEqual(invalid_etat.status_code, 400)
        self.assertEqual(invalid_etat.json()["detail"], "État invalide.")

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

    def test_upload_kilometrage_photo(self):
        media_root = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, media_root, ignore_errors=True)
        headers = self._headers()
        vehicule = Vehicule.objects.create(**self._payload())
        url = f"/api/v1/vehicules/{vehicule.pk}/kilometrage-photo"

        with override_settings(MEDIA_ROOT=media_root):
            self.assertIsNone(self.client.get(f"/api/v1/vehicules/{vehicule.pk}", **headers).json()["kilometragePhoto"])

            missing = self.client.post(url, **headers)
            self.assertEqual(missing.status_code, 400)

            invalid = self.client.post(
                url,
                {"photo": SimpleUploadedFile("km.txt", b"texte", content_type="text/plain")},
                **headers,
            )
            self.assertEqual(invalid.status_code, 400)

            uploaded = self.client.post(
                url,
                {"photo": SimpleUploadedFile("km.png", b"\x89PNG\r\n", content_type="image/png")},
                **headers,
            )
            self.assertEqual(uploaded.status_code, 200)
            self.assertIn("/media/vehicules/kilometrage/", uploaded.json()["kilometragePhoto"])

            forbidden = self.client.post(
                url,
                {"photo": SimpleUploadedFile("km.png", b"\x89PNG\r\n", content_type="image/png")},
                **self._headers("chauffeur@example.com"),
            )
            self.assertEqual(forbidden.status_code, 403)

            self.assertEqual(self.client.delete(f"/api/v1/vehicules/{vehicule.pk}", **headers).status_code, 204)

    def test_dashboard_summary(self):
        self.assertEqual(self.client.get("/api/v1/dashboard/summary").status_code, 401)
        Vehicule.objects.create(**self._payload())
        Vehicule.objects.create(**self._payload(matricule="111 TUN 2222", etat="EN_PANNE"))

        for email in ("chef@example.com", "chauffeur@example.com"):
            response = self.client.get("/api/v1/dashboard/summary", **self._headers(email))
            self.assertEqual(response.status_code, 200)
            data = response.json()
            self.assertEqual(data["totalVehicules"], 2)
            self.assertEqual(data["vehiculesDisponibles"], 1)
            self.assertEqual(data["vehiculesIndisponibles"], 1)
            self.assertEqual(data["vehiculesParEtat"]["EN_PANNE"], 1)
            self.assertEqual(data["totalChauffeurs"], 1)
