import uuid

from django.contrib.auth.base_user import AbstractBaseUser, BaseUserManager
from django.contrib.auth.models import PermissionsMixin
from django.db import models


class Role(models.Model):
    SUPER_ADMIN = "SUPER_ADMIN"
    CHEF_DE_PARC = "CHEF_DE_PARC"
    CHAUFFEUR = "CHAUFFEUR"
    # Roles a SUPER_ADMIN may assign when creating an account.
    CREATABLE = (CHEF_DE_PARC, CHAUFFEUR)

    nom = models.CharField(max_length=100, unique=True)
    droits_acces = models.ManyToManyField("DroitAcces", blank=True, related_name="roles")

    def __str__(self):
        return self.nom


class DroitAcces(models.Model):
    code = models.CharField(max_length=100, unique=True)
    libelle = models.CharField(max_length=255)

    def __str__(self):
        return self.libelle


class UtilisateurManager(BaseUserManager):
    use_in_migrations = True

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("An email address is required.")
        user = self.model(email=self.normalize_email(email), **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("actif", True)

        if not extra_fields["is_staff"]:
            raise ValueError("A superuser must have is_staff=True.")
        if not extra_fields["is_superuser"]:
            raise ValueError("A superuser must have is_superuser=True.")
        if extra_fields.get("role") is None:
            extra_fields["role"], _ = Role.objects.get_or_create(nom=Role.SUPER_ADMIN)

        return self.create_user(email, password, **extra_fields)


class Utilisateur(AbstractBaseUser, PermissionsMixin):
    nom = models.CharField(max_length=150)
    prenom = models.CharField(max_length=150)
    email = models.EmailField(unique=True)
    actif = models.BooleanField(default=True)
    role = models.ForeignKey(
        Role,
        on_delete=models.PROTECT,
        related_name="utilisateurs",
        null=True,
        blank=True,
    )
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(auto_now_add=True)

    objects = UtilisateurManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["nom", "prenom"]

    @property
    def is_active(self):
        return self.actif

    @is_active.setter
    def is_active(self, value):
        self.actif = value

    def __str__(self):
        return self.email


class RevokedToken(models.Model):
    jti = models.UUIDField(default=uuid.uuid4, unique=True)
    utilisateur = models.ForeignKey(Utilisateur, on_delete=models.CASCADE)
    expires_at = models.DateTimeField()
    revoked_at = models.DateTimeField(auto_now_add=True)
