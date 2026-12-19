import json
import uuid
from datetime import datetime, timedelta, timezone

import jwt
from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt

from .models import RevokedToken, Role, Utilisateur


TOKEN_LIFETIME = timedelta(minutes=15)


def _serialize_user(user):
    role = user.role
    return {
        "id": user.pk,
        "nom": user.nom,
        "prenom": user.prenom,
        "email": user.email,
        "actif": user.actif,
        "role": {
            "id": role.pk,
            "nom": role.nom,
            "droitsAcces": [
                {"id": right.pk, "code": right.code, "libelle": right.libelle}
                for right in role.droits_acces.all()
            ],
        },
    }


def _read_json_body(request):
    try:
        return json.loads(request.body)
    except (UnicodeDecodeError, json.JSONDecodeError):
        return None


def _authenticate_bearer_token(request):
    authorization = request.headers.get("Authorization", "")
    scheme, separator, token = authorization.partition(" ")
    if not separator or scheme.lower() != "bearer" or not token:
        return None

    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        token_id = uuid.UUID(payload["jti"])
        user = Utilisateur.objects.get(pk=payload["sub"], actif=True)
    except (jwt.InvalidTokenError, KeyError, TypeError, ValueError, Utilisateur.DoesNotExist):
        return None

    if RevokedToken.objects.filter(jti=token_id).exists():
        return None
    return user, token_id, datetime.fromtimestamp(payload["exp"], tz=timezone.utc)


@csrf_exempt
def login(request):
    if request.method != "POST":
        return JsonResponse({"detail": "Method not allowed."}, status=405)

    data = _read_json_body(request)
    if not isinstance(data, dict):
        return JsonResponse({"detail": "A valid JSON object is required."}, status=400)

    email = data.get("email")
    password = data.get("password")
    if not isinstance(email, str) or not isinstance(password, str) or not email or not password:
        return JsonResponse({"detail": "Email and password are required."}, status=400)

    user = authenticate(request, email=email, password=password)
    if user is None:
        return JsonResponse({"detail": "Invalid credentials."}, status=401)
    if user.role_id is None:
        return JsonResponse({"detail": "This user has no assigned role."}, status=403)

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
    return JsonResponse({"accessToken": access_token, "user": _serialize_user(user)})


@csrf_exempt
def logout(request):
    if request.method != "POST":
        return JsonResponse({"detail": "Method not allowed."}, status=405)

    authenticated = _authenticate_bearer_token(request)
    if authenticated is None:
        return JsonResponse({"detail": "A valid bearer token is required."}, status=401)

    user, token_id, expires_at = authenticated
    RevokedToken.objects.get_or_create(
        jti=token_id,
        defaults={"utilisateur": user, "expires_at": expires_at},
    )
    return HttpResponse(status=204)


@csrf_exempt
def create_utilisateur(request):
    if request.method != "POST":
        return JsonResponse({"detail": "Method not allowed."}, status=405)

    authenticated = _authenticate_bearer_token(request)
    if authenticated is None:
        return JsonResponse({"detail": "A valid bearer token is required."}, status=401)
    if authenticated[0].role is None or authenticated[0].role.nom != Role.SUPER_ADMIN:
        return JsonResponse({"detail": "Only a SUPER_ADMIN can create accounts."}, status=403)

    data = _read_json_body(request)
    if not isinstance(data, dict):
        return JsonResponse({"detail": "A valid JSON object is required."}, status=400)

    fields = {name: data.get(name) for name in ("nom", "prenom", "email", "motDePasse", "role")}
    if not all(isinstance(value, str) and value.strip() for value in fields.values()):
        return JsonResponse(
            {"detail": "nom, prenom, email, motDePasse and role are required."}, status=400
        )
    actif = data.get("actif", True)
    if not isinstance(actif, bool):
        return JsonResponse({"detail": "actif must be a boolean."}, status=400)
    if fields["role"] not in Role.CREATABLE:
        return JsonResponse(
            {"detail": "role must be one of: " + ", ".join(Role.CREATABLE) + "."}, status=400
        )

    email = Utilisateur.objects.normalize_email(fields["email"].strip())
    try:
        validate_email(email)
        validate_password(fields["motDePasse"])
    except ValidationError as error:
        return JsonResponse({"detail": " ".join(error.messages)}, status=400)
    if Utilisateur.objects.filter(email__iexact=email).exists():
        return JsonResponse({"detail": "This email is already used."}, status=409)

    role, _ = Role.objects.get_or_create(nom=fields["role"])
    user = Utilisateur.objects.create_user(
        email=email,
        password=fields["motDePasse"],
        nom=fields["nom"].strip(),
        prenom=fields["prenom"].strip(),
        actif=actif,
        role=role,
    )
    return JsonResponse(_serialize_user(user), status=201)


@csrf_exempt
def me(request):
    if request.method != "GET":
        return JsonResponse({"detail": "Method not allowed."}, status=405)

    authenticated = _authenticate_bearer_token(request)
    if authenticated is None:
        return JsonResponse({"detail": "A valid bearer token is required."}, status=401)

    user = authenticated[0]
    if user.role_id is None:
        return JsonResponse({"detail": "This user has no assigned role."}, status=403)
    return JsonResponse(_serialize_user(user))
