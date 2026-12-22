import uuid
from datetime import datetime, timezone

import jwt
from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt

from .auth import (
    TOKEN_LIFETIME,
    authenticate_bearer_token,
    read_json_body,
    serialize_user,
)
from .models import RevokedToken, Role, Utilisateur


@csrf_exempt
def login(request):
    if request.method != "POST":
        return JsonResponse({"detail": "Méthode non autorisée."}, status=405)

    data = read_json_body(request)
    if not isinstance(data, dict):
        return JsonResponse({"detail": "JSON invalide."}, status=400)

    email = data.get("email")
    password = data.get("password")
    if not isinstance(email, str) or not isinstance(password, str) or not email.strip() or not password:
        return JsonResponse({"detail": "Email et mot de passe requis."}, status=400)

    user = authenticate(request, email=email.strip(), password=password)
    if user is None:
        return JsonResponse({"detail": "Identifiants invalides."}, status=401)
    if user.role_id is None:
        return JsonResponse({"detail": "Aucun rôle attribué."}, status=403)

    now = datetime.now(timezone.utc)
    access_token = jwt.encode(
        {
            "sub": str(user.pk),
            "jti": str(uuid.uuid4()),
            "iat": now,
            "exp": now + TOKEN_LIFETIME,
        },
        settings.SECRET_KEY,
        algorithm="HS256",
    )
    return JsonResponse({"accessToken": access_token, "user": serialize_user(user)})


@csrf_exempt
def logout(request):
    if request.method != "POST":
        return JsonResponse({"detail": "Méthode non autorisée."}, status=405)

    authenticated = authenticate_bearer_token(request)
    if authenticated is None:
        return JsonResponse({"detail": "Jeton invalide."}, status=401)

    user, token_id, expires_at = authenticated
    RevokedToken.objects.get_or_create(
        jti=token_id,
        defaults={"utilisateur": user, "expires_at": expires_at},
    )
    return HttpResponse(status=204)


@csrf_exempt
def create_utilisateur(request):
    if request.method != "POST":
        return JsonResponse({"detail": "Méthode non autorisée."}, status=405)

    authenticated = authenticate_bearer_token(request)
    if authenticated is None:
        return JsonResponse({"detail": "Jeton invalide."}, status=401)
    if authenticated[0].role is None or authenticated[0].role.nom != Role.SUPER_ADMIN:
        return JsonResponse({"detail": "Accès refusé."}, status=403)

    data = read_json_body(request)
    if not isinstance(data, dict):
        return JsonResponse({"detail": "JSON invalide."}, status=400)

    fields = {name: data.get(name) for name in ("nom", "prenom", "email", "motDePasse", "role")}
    if not all(isinstance(value, str) and value.strip() for value in fields.values()):
        return JsonResponse({"detail": "Champs obligatoires manquants."}, status=400)
    actif = data.get("actif", True)
    if not isinstance(actif, bool):
        return JsonResponse({"detail": "Champ actif invalide."}, status=400)
    if fields["role"] not in Role.CREATABLE:
        return JsonResponse({"detail": "Rôle invalide."}, status=400)

    email = Utilisateur.objects.normalize_email(fields["email"].strip())
    try:
        validate_email(email)
    except ValidationError:
        return JsonResponse({"detail": "Email invalide."}, status=400)
    try:
        validate_password(fields["motDePasse"])
    except ValidationError:
        return JsonResponse({"detail": "Mot de passe invalide."}, status=400)
    if Utilisateur.objects.filter(email__iexact=email).exists():
        return JsonResponse({"detail": "Email déjà utilisé."}, status=409)

    role, _ = Role.objects.get_or_create(nom=fields["role"])
    user = Utilisateur.objects.create_user(
        email=email,
        password=fields["motDePasse"],
        nom=fields["nom"].strip(),
        prenom=fields["prenom"].strip(),
        actif=actif,
        role=role,
    )
    return JsonResponse(serialize_user(user), status=201)


@csrf_exempt
def me(request):
    if request.method not in ("GET", "PATCH"):
        return JsonResponse({"detail": "Méthode non autorisée."}, status=405)

    authenticated = authenticate_bearer_token(request)
    if authenticated is None:
        return JsonResponse({"detail": "Jeton invalide."}, status=401)

    user = authenticated[0]
    if user.role_id is None:
        return JsonResponse({"detail": "Aucun rôle attribué."}, status=403)

    if request.method == "GET":
        return JsonResponse(serialize_user(user))

    data = read_json_body(request)
    if not isinstance(data, dict):
        return JsonResponse({"detail": "JSON invalide."}, status=400)

    updates = {}
    for field in ("nom", "prenom", "email"):
        if field not in data:
            continue
        value = data[field]
        if not isinstance(value, str) or not value.strip():
            return JsonResponse({"detail": "Champs obligatoires manquants."}, status=400)
        updates[field] = value.strip()

    if "email" in updates:
        email = Utilisateur.objects.normalize_email(updates["email"])
        try:
            validate_email(email)
        except ValidationError:
            return JsonResponse({"detail": "Email invalide."}, status=400)
        if Utilisateur.objects.filter(email__iexact=email).exclude(pk=user.pk).exists():
            return JsonResponse({"detail": "Email déjà utilisé."}, status=409)
        updates["email"] = email

    for field, value in updates.items():
        setattr(user, field, value)
    if updates:
        user.save(update_fields=list(updates))
    return JsonResponse(serialize_user(user))


@csrf_exempt
def change_password(request):
    if request.method != "POST":
        return JsonResponse({"detail": "Méthode non autorisée."}, status=405)

    authenticated = authenticate_bearer_token(request)
    if authenticated is None:
        return JsonResponse({"detail": "Jeton invalide."}, status=401)
    user = authenticated[0]

    data = read_json_body(request)
    if not isinstance(data, dict):
        return JsonResponse({"detail": "JSON invalide."}, status=400)

    current = data.get("ancienMotDePasse")
    new = data.get("nouveauMotDePasse")
    if not isinstance(current, str) or not isinstance(new, str) or not current or not new:
        return JsonResponse({"detail": "Champs obligatoires manquants."}, status=400)
    if not user.check_password(current):
        return JsonResponse({"detail": "Mot de passe actuel incorrect."}, status=400)
    try:
        validate_password(new, user)
    except ValidationError as error:
        return JsonResponse({"detail": " ".join(error.messages) or "Mot de passe invalide."}, status=400)

    user.set_password(new)
    user.save(update_fields=["password"])
    return HttpResponse(status=204)
