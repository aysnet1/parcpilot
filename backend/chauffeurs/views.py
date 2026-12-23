import re
from functools import wraps

from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError, transaction
from django.db.models import Q
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt

from accounts.auth import authenticate_bearer_token, read_json_body, serialize_user
from accounts.models import Role, Utilisateur

from .models import Chauffeur


MANAGEMENT_ROLES = {Role.SUPER_ADMIN, Role.CHEF_DE_PARC, "DIRECTEUR", "DIRECTEUR_LOGISTIQUE"}


def management_required(view):
    @csrf_exempt
    @wraps(view)
    def wrapped(request, *args, **kwargs):
        auth = authenticate_bearer_token(request)
        if auth is None:
            return JsonResponse({"detail": "Jeton invalide."}, status=401)
        if not auth[0].role or auth[0].role.nom not in MANAGEMENT_ROLES:
            return JsonResponse({"detail": "Accès refusé."}, status=403)
        return view(request, auth[0], *args, **kwargs)

    return wrapped


def serialize_driver(user):
    profile = user if isinstance(user, Chauffeur) else getattr(user, "chauffeur", None)
    return {
        **serialize_user(user),
        "cin": profile.cin if profile else "",
        "grade": profile.grade if profile else "",
        "fonction": profile.fonction if profile else "",
        "disponible": profile.disponible if profile else False,
    }


def save_driver(request, manager, user=None):
    data = read_json_body(request)
    if not isinstance(data, dict) or not isinstance(data.get("disponible"), bool):
        return JsonResponse({"detail": "Données invalides."}, status=400)
    if data.get("actif", True) is not True:
        return JsonResponse({"detail": "Utilisez la désactivation du chauffeur."}, status=400)

    fields = {}
    for key in ("prenom", "nom", "email", "cin", "grade", "fonction"):
        value = data.get(key, "")
        if not isinstance(value, str) or len(value.strip()) > (254 if key == "email" else 150):
            return JsonResponse({"detail": "Champ invalide."}, status=400)
        fields[key] = value.strip()

    if not fields["nom"] or not fields["prenom"] or not re.fullmatch(r"[0-9]{8}", fields["cin"]):
        return JsonResponse({"detail": "Nom, prénom et CIN à huit chiffres requis."}, status=400)
    email = Utilisateur.objects.normalize_email(fields["email"])
    try:
        validate_email(email)
    except ValidationError:
        return JsonResponse({"detail": "Adresse e-mail invalide."}, status=400)

    creating = user is None
    if creating:
        role, _ = Role.objects.get_or_create(nom=Role.CHAUFFEUR)
        user = Chauffeur(role=role)
        user.set_unusable_password()
    else:
        user = Chauffeur.from_user(user)
    user.email = email
    user.nom = fields["nom"]
    user.prenom = fields["prenom"]
    if "motDePasse" in data:
        if not creating or manager.role.nom != Role.SUPER_ADMIN:
            return JsonResponse({"detail": "Mot de passe non autorisé."}, status=403)
        password = data["motDePasse"]
        if not isinstance(password, str) or not password.strip():
            return JsonResponse({"detail": "Mot de passe invalide."}, status=400)
        try:
            validate_password(password, user)
        except ValidationError:
            return JsonResponse({"detail": "Mot de passe invalide."}, status=400)
        user.set_password(password)

    if Utilisateur.objects.filter(email__iexact=email).exclude(pk=user.pk).exists():
        return JsonResponse({"detail": "Adresse e-mail déjà utilisée."}, status=409)
    user.cin = fields["cin"]
    user.grade = fields["grade"]
    user.fonction = fields["fonction"]
    user.disponible = data["disponible"]
    try:
        with transaction.atomic():
            user.save()
    except IntegrityError:
        return JsonResponse({"detail": "CIN ou adresse e-mail déjà utilisé."}, status=409)

    return JsonResponse(serialize_driver(user), status=201 if creating else 200)


@management_required
def collection(request, manager):
    if request.method == "POST":
        return save_driver(request, manager)
    if request.method != "GET":
        return JsonResponse({"detail": "Méthode non autorisée."}, status=405)

    users = Chauffeur.active_users().select_related("role", "chauffeur").prefetch_related("role__droits_acces")
    for term in request.GET.get("q", "").split():
        users = users.filter(
            Q(nom__icontains=term) | Q(prenom__icontains=term) | Q(chauffeur__cin__icontains=term)
        )
    grade = request.GET.get("grade", "").strip()
    if grade:
        users = users.filter(chauffeur__grade__iexact=grade)
    if "disponible" in request.GET:
        status = request.GET["disponible"].strip().lower()
        if status == "true":
            users = users.filter(chauffeur__disponible=True)
        elif status == "false":
            users = users.exclude(chauffeur__disponible=True)
        else:
            return JsonResponse({"detail": "Disponibilité invalide."}, status=400)

    return JsonResponse([serialize_driver(u) for u in users.order_by("prenom", "nom", "pk")], safe=False)


@management_required
def detail(request, manager, pk):
    if request.method not in ("GET", "PUT"):
        return JsonResponse({"detail": "Méthode non autorisée."}, status=405)
    with transaction.atomic():
        users = Chauffeur.active_users()
        if request.method == "PUT":
            users = users.select_for_update()
        user = users.filter(pk=pk).first()
        if not user:
            return JsonResponse({"detail": "Chauffeur introuvable."}, status=404)
        if request.method == "PUT":
            return save_driver(request, manager, user)
        return JsonResponse(serialize_driver(user))


@management_required
def deactivate(request, manager, pk):
    if request.method != "POST":
        return JsonResponse({"detail": "Méthode non autorisée."}, status=405)
    with transaction.atomic():
        if not Chauffeur.active_users().filter(pk=pk).update(actif=False):
            return JsonResponse({"detail": "Chauffeur introuvable."}, status=404)
        Chauffeur.objects.filter(pk=pk).update(disponible=False)
    return HttpResponse(status=204)
