from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path

from accounts import views as accounts_views
from chauffeurs import views as chauffeurs_views
from vehicules import views as vehicules_views


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/auth/login", accounts_views.login, name="auth-login"),
    path("api/v1/auth/logout", accounts_views.logout, name="auth-logout"),
    path("api/v1/auth/me", accounts_views.me, name="auth-me"),
    path("api/v1/auth/me/password", accounts_views.change_password, name="auth-me-password"),
    path("api/v1/dashboard/summary", vehicules_views.dashboard_summary, name="dashboard-summary"),
    path("api/v1/utilisateurs", accounts_views.create_utilisateur, name="utilisateurs-create"),
    path("api/v1/chauffeurs", chauffeurs_views.collection, name="chauffeurs-collection"),
    path("api/v1/chauffeurs/<int:pk>", chauffeurs_views.detail, name="chauffeurs-detail"),
    path("api/v1/chauffeurs/<int:pk>/deactivation", chauffeurs_views.deactivate, name="chauffeurs-deactivate"),
    path("api/v1/vehicules", vehicules_views.vehicules_collection, name="vehicules-collection"),
    path("api/v1/vehicules/<int:vehicule_id>", vehicules_views.vehicule_detail, name="vehicules-detail"),
    path("api/v1/vehicules/<int:vehicule_id>/etat", vehicules_views.vehicule_etat, name="vehicules-etat"),
    path(
        "api/v1/vehicules/<int:vehicule_id>/kilometrage-photo",
        vehicules_views.vehicule_kilometrage_photo,
        name="vehicules-kilometrage-photo",
    ),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
