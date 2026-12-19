from django.contrib import admin
from django.urls import path

from accounts import views


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/auth/login", views.login, name="auth-login"),
    path("api/v1/auth/logout", views.logout, name="auth-logout"),
    path("api/v1/auth/me", views.me, name="auth-me"),
    path("api/v1/utilisateurs", views.create_utilisateur, name="utilisateurs-create"),
]
