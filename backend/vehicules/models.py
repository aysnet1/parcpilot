from django.db import models


class Vehicule(models.Model):
    matricule = models.CharField(max_length=50, unique=True)
    marque = models.CharField(max_length=100)
    modele = models.CharField(max_length=100)
    date = models.CharField(max_length=32)
    disponible = models.BooleanField(default=True)

    class Meta:
        ordering = ["-id"]

    def __str__(self):
        return f"{self.matricule} - {self.marque} {self.modele}"
