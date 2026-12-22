from django.db import models


class Vehicule(models.Model):
    class Etat(models.TextChoices):
        DISPONIBLE = "DISPONIBLE", "Disponible"
        AFFECTE = "AFFECTE", "Affecté"
        EN_MAINTENANCE = "EN_MAINTENANCE", "En maintenance"
        EN_PANNE = "EN_PANNE", "En panne"
        HORS_SERVICE = "HORS_SERVICE", "Hors service"

    matricule = models.CharField(max_length=50, unique=True)
    marque = models.CharField(max_length=100)
    modele = models.CharField(max_length=100)
    date = models.CharField(max_length=32)
    disponible = models.BooleanField(default=True)
    etat = models.CharField(max_length=20, choices=Etat.choices, default=Etat.DISPONIBLE)
    kilometrage_photo = models.FileField(upload_to="vehicules/kilometrage/", blank=True)

    class Meta:
        ordering = ["-id"]

    def save(self, *args, **kwargs):
        self.disponible = self.etat == self.Etat.DISPONIBLE
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.matricule} - {self.marque} {self.modele}"
