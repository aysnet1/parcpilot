from django import forms
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.forms import UserChangeForm
from django.utils.html import format_html

from .models import DroitAcces, Role, Utilisateur

admin.site.site_header = "PARCPILOT"
admin.site.site_title = "PARCPILOT Admin"
admin.site.index_title = "Gestion du parc et des accès"


class UtilisateurCreationForm(forms.ModelForm):
    password1 = forms.CharField(label="Mot de passe", widget=forms.PasswordInput)
    password2 = forms.CharField(label="Confirmation du mot de passe", widget=forms.PasswordInput)

    class Meta:
        model = Utilisateur
        fields = ("email", "nom", "prenom", "role")

    def clean_password2(self):
        password1 = self.cleaned_data.get("password1")
        password2 = self.cleaned_data.get("password2")
        if password1 and password2 and password1 != password2:
            raise forms.ValidationError("Mots de passe différents.")
        return password2

    def save(self, commit=True):
        user = super().save(commit=False)
        user.set_password(self.cleaned_data["password1"])
        if commit:
            user.save()
        return user


class UtilisateurChangeForm(UserChangeForm):
    class Meta(UserChangeForm.Meta):
        model = Utilisateur
        fields = "__all__"


@admin.register(Utilisateur)
class UtilisateurAdmin(UserAdmin):
    form = UtilisateurChangeForm
    add_form = UtilisateurCreationForm
    ordering = ("email",)
    list_display = ("email", "nom_complet", "role_badge", "statut_badge", "is_staff")
    list_filter = ("actif", "is_staff", "role")
    search_fields = ("email", "nom", "prenom")
    list_select_related = ("role",)
    list_per_page = 25
    actions = ("activer_utilisateurs", "desactiver_utilisateurs")

    fieldsets = (
        ("Connexion", {"fields": ("email", "password")}),
        ("Profil", {"fields": ("nom", "prenom", "role", "actif")}),
        ("Permissions", {"fields": ("is_staff", "is_superuser", "groups", "user_permissions")}),
        ("Dates", {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": ("email", "nom", "prenom", "role", "password1", "password2"),
            },
        ),
    )
    readonly_fields = ("last_login", "date_joined")

    @admin.display(description="Nom complet", ordering="nom")
    def nom_complet(self, obj):
        return f"{obj.prenom} {obj.nom}".strip()

    @admin.display(description="Rôle", ordering="role__nom")
    def role_badge(self, obj):
        if not obj.role:
            return format_html('<span class="pp-badge pp-badge-neutral">Aucun</span>')
        return format_html('<span class="pp-badge pp-badge-role">{}</span>', obj.role.nom)

    @admin.display(description="Statut", ordering="actif")
    def statut_badge(self, obj):
        if obj.actif:
            return format_html('<span class="pp-badge pp-badge-success">Actif</span>')
        return format_html('<span class="pp-badge pp-badge-neutral">Inactif</span>')

    @admin.action(description="Activer les utilisateurs sélectionnés")
    def activer_utilisateurs(self, request, queryset):
        queryset.update(actif=True)

    @admin.action(description="Désactiver les utilisateurs sélectionnés")
    def desactiver_utilisateurs(self, request, queryset):
        queryset.update(actif=False)


@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    list_display = ("nom", "nombre_droits", "nombre_utilisateurs")
    search_fields = ("nom",)
    filter_horizontal = ("droits_acces",)
    ordering = ("nom",)

    @admin.display(description="Droits d'accès")
    def nombre_droits(self, obj):
        return obj.droits_acces.count()

    @admin.display(description="Utilisateurs")
    def nombre_utilisateurs(self, obj):
        return obj.utilisateurs.count()


@admin.register(DroitAcces)
class DroitAccesAdmin(admin.ModelAdmin):
    list_display = ("code", "libelle")
    search_fields = ("code", "libelle")
    ordering = ("code",)
