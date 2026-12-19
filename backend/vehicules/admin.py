from django.contrib import admin
from django.utils.html import format_html

from .models import Vehicule


@admin.register(Vehicule)
class VehiculeAdmin(admin.ModelAdmin):
    list_display = ("matricule", "marque", "modele", "date", "disponibilite_badge")
    list_display_links = ("matricule",)
    search_fields = ("matricule", "marque", "modele")
    list_filter = ("disponible", "marque")
    ordering = ("-id",)
    list_per_page = 25
    actions = ("marquer_disponible", "marquer_indisponible")

    fieldsets = (
        ("Identification", {"fields": ("matricule", "date")}),
        ("Caractéristiques", {"fields": ("marque", "modele")}),
        ("Disponibilité", {"fields": ("disponible",)}),
    )

    @admin.display(description="Disponibilité", ordering="disponible")
    def disponibilite_badge(self, obj):
        if obj.disponible:
            return format_html('<span class="pp-badge pp-badge-success">Disponible</span>')
        return format_html('<span class="pp-badge pp-badge-neutral">Indisponible</span>')

    @admin.action(description="Marquer comme disponible")
    def marquer_disponible(self, request, queryset):
        queryset.update(disponible=True)

    @admin.action(description="Marquer comme indisponible")
    def marquer_indisponible(self, request, queryset):
        queryset.update(disponible=False)
