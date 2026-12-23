from django.db import models

from accounts.models import Role, Utilisateur


class Chauffeur(Utilisateur):
    utilisateur = models.OneToOneField(
        Utilisateur, parent_link=True, primary_key=True, on_delete=models.CASCADE,
    )
    cin = models.CharField(max_length=8, unique=True)
    grade = models.CharField(max_length=150, blank=True)
    fonction = models.CharField(max_length=150, blank=True)
    disponible = models.BooleanField(default=True)

    @staticmethod
    def active_users():
        return Utilisateur.objects.filter(role__nom=Role.CHAUFFEUR, actif=True)

    @classmethod
    def from_user(cls, user):
        # Conserver les champs hérités, y compris le mot de passe, lors du premier ajout de la fiche.
        fields = {field.attname: getattr(user, field.attname) for field in Utilisateur._meta.local_fields}
        return cls(utilisateur=user, **fields)
