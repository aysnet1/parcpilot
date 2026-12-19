from django.contrib import admin
from django.urls import path

from accounts import views as accounts_views
from vehicules import views as vehicules_views


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/auth/login", accounts_views.login, name="auth-login"),
    path("api/v1/auth/logout", accounts_views.logout, name="auth-logout"),
    path("api/v1/auth/me", accounts_views.me, name="auth-me"),
    path("api/v1/utilisateurs", accounts_views.create_utilisateur, name="utilisateurs-create"),
    path("api/v1/vehicules", vehicules_views.vehicules_collection, name="vehicules-collection"),
    path("api/v1/vehicules/<int:vehicule_id>", vehicules_views.vehicule_detail, name="vehicules-detail"),
    path("api/v1/vehicules/<int:vehicule_id>/etat", vehicules_views.vehicule_etat, name="vehicules-etat"),
]
