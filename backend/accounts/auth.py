import json
import uuid
from datetime import datetime, timedelta, timezone

import jwt
from django.conf import settings

from .models import RevokedToken, Utilisateur


TOKEN_LIFETIME = timedelta(minutes=15)


def serialize_user(user):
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


def read_json_body(request):
    try:
        return json.loads(request.body)
    except (UnicodeDecodeError, json.JSONDecodeError):
        return None


def authenticate_bearer_token(request):
    authorization = request.headers.get("Authorization", "")
    scheme, separator, token = authorization.partition(" ")
    if not separator or scheme.lower() != "bearer" or not token:
        return None

    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        token_id = uuid.UUID(payload["jti"])
        user = Utilisateur.objects.select_related("role").get(pk=payload["sub"], actif=True)
    except (jwt.InvalidTokenError, KeyError, TypeError, ValueError, Utilisateur.DoesNotExist):
        return None

    if RevokedToken.objects.filter(jti=token_id).exists():
        return None
    return user, token_id, datetime.fromtimestamp(payload["exp"], tz=timezone.utc)
