from django.db.models import Count, Q
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt

from accounts.auth import authenticate_bearer_token, read_json_body
from accounts.models import Role
from chauffeurs.models import Chauffeur

from .models import Vehicule


MAX_PHOTO_SIZE = 5 * 1024 * 1024
ALLOWED_PHOTO_TYPES = {"image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"}

WRITE_ROLES = {Role.SUPER_ADMIN, Role.CHEF_DE_PARC, "DIRECTEUR", "DIRECTEUR_LOGISTIQUE"}


def _serialize_vehicule(vehicule, request=None):
    photo_url = None
    if vehicule.kilometrage_photo:
        photo_url = vehicule.kilometrage_photo.url
        if request is not None:
            photo_url = request.build_absolute_uri(photo_url)
    return {
        "id": vehicule.pk,
        "matricule": vehicule.matricule,
        "marque": vehicule.marque,
        "modele": vehicule.modele,
        "date": vehicule.date,
        "disponible": vehicule.disponible,
        "etat": vehicule.etat,
        "kilometragePhoto": photo_url,
    }


def _can_write(user):
    return user.role is not None and user.role.nom in WRITE_ROLES


def _validate_vehicule_payload(data):
    if not isinstance(data, dict):
        return None, JsonResponse({"detail": "JSON invalide."}, status=400)

    text_fields = {}
    for field in ("matricule", "marque", "modele", "date"):
        value = data.get(field)
        if not isinstance(value, str) or not value.strip():
            return None, JsonResponse({"detail": "Champs obligatoires manquants."}, status=400)
        text_fields[field] = value.strip()

    etat = data.get("etat")
    if etat is not None:
        if etat not in Vehicule.Etat.values:
            return None, JsonResponse({"detail": "État invalide."}, status=400)
    else:
        disponible = data.get("disponible")
        if not isinstance(disponible, bool):
            return None, JsonResponse({"detail": "Champ disponible invalide."}, status=400)
        etat = Vehicule.Etat.DISPONIBLE if disponible else Vehicule.Etat.HORS_SERVICE

    text_fields["etat"] = etat
    return text_fields, None


def _parse_bool_query(raw_value):
    normalized = raw_value.strip().lower()
    if normalized == "true":
        return True
    if normalized == "false":
        return False
    return None


@csrf_exempt
def vehicules_collection(request):
    if request.method not in ("GET", "POST"):
        return JsonResponse({"detail": "Méthode non autorisée."}, status=405)

    authenticated = authenticate_bearer_token(request)
    if authenticated is None:
        return JsonResponse({"detail": "Jeton invalide."}, status=401)
    user = authenticated[0]

    if request.method == "GET":
        queryset = Vehicule.objects.all()
        query = request.GET.get("q", "").strip()
        if query:
            queryset = queryset.filter(
                Q(matricule__icontains=query)
                | Q(marque__icontains=query)
                | Q(modele__icontains=query)
            )
        disponible_param = request.GET.get("disponible")
        if disponible_param is not None and disponible_param.strip() != "":
            parsed = _parse_bool_query(disponible_param)
            if parsed is None:
                return JsonResponse({"detail": "Filtre disponible invalide."}, status=400)
            queryset = queryset.filter(disponible=parsed)
        etat_param = request.GET.get("etat", "").strip()
        if etat_param:
            if etat_param not in Vehicule.Etat.values:
                return JsonResponse({"detail": "Filtre état invalide."}, status=400)
            queryset = queryset.filter(etat=etat_param)

        return JsonResponse([_serialize_vehicule(v, request) for v in queryset], safe=False)

    if not _can_write(user):
        return JsonResponse({"detail": "Accès refusé."}, status=403)

    payload, error_response = _validate_vehicule_payload(read_json_body(request))
    if error_response is not None:
        return error_response

    if Vehicule.objects.filter(matricule__iexact=payload["matricule"]).exists():
        return JsonResponse({"detail": "Matricule déjà utilisé."}, status=409)

    vehicule = Vehicule.objects.create(**payload)
    return JsonResponse(_serialize_vehicule(vehicule, request), status=201)


@csrf_exempt
def vehicule_detail(request, vehicule_id):
    if request.method not in ("GET", "PUT", "DELETE"):
        return JsonResponse({"detail": "Méthode non autorisée."}, status=405)

    authenticated = authenticate_bearer_token(request)
    if authenticated is None:
        return JsonResponse({"detail": "Jeton invalide."}, status=401)
    user = authenticated[0]

    try:
        vehicule = Vehicule.objects.get(pk=vehicule_id)
    except Vehicule.DoesNotExist:
        return JsonResponse({"detail": "Véhicule introuvable."}, status=404)

    if request.method == "GET":
        return JsonResponse(_serialize_vehicule(vehicule, request))

    if not _can_write(user):
        return JsonResponse({"detail": "Accès refusé."}, status=403)

    if request.method == "DELETE":
        if vehicule.kilometrage_photo:
            vehicule.kilometrage_photo.delete(save=False)
        vehicule.delete()
        return HttpResponse(status=204)

    payload, error_response = _validate_vehicule_payload(read_json_body(request))
    if error_response is not None:
        return error_response

    if Vehicule.objects.filter(matricule__iexact=payload["matricule"]).exclude(pk=vehicule.pk).exists():
        return JsonResponse({"detail": "Matricule déjà utilisé."}, status=409)

    for key, value in payload.items():
        setattr(vehicule, key, value)
    vehicule.save()
    return JsonResponse(_serialize_vehicule(vehicule, request))


@csrf_exempt
def vehicule_etat(request, vehicule_id):
    if request.method != "GET":
        return JsonResponse({"detail": "Méthode non autorisée."}, status=405)

    authenticated = authenticate_bearer_token(request)
    if authenticated is None:
        return JsonResponse({"detail": "Jeton invalide."}, status=401)

    try:
        vehicule = Vehicule.objects.get(pk=vehicule_id)
    except Vehicule.DoesNotExist:
        return JsonResponse({"detail": "Véhicule introuvable."}, status=404)

    return JsonResponse({"disponible": vehicule.disponible, "etat": vehicule.etat})


@csrf_exempt
def vehicule_kilometrage_photo(request, vehicule_id):
    if request.method != "POST":
        return JsonResponse({"detail": "Méthode non autorisée."}, status=405)

    authenticated = authenticate_bearer_token(request)
    if authenticated is None:
        return JsonResponse({"detail": "Jeton invalide."}, status=401)
    if not _can_write(authenticated[0]):
        return JsonResponse({"detail": "Accès refusé."}, status=403)

    try:
        vehicule = Vehicule.objects.get(pk=vehicule_id)
    except Vehicule.DoesNotExist:
        return JsonResponse({"detail": "Véhicule introuvable."}, status=404)

    photo = request.FILES.get("photo")
    if photo is None:
        return JsonResponse({"detail": "Photo du kilométrage requise."}, status=400)
    if photo.content_type not in ALLOWED_PHOTO_TYPES:
        return JsonResponse({"detail": "Format d'image non supporté."}, status=400)
    if photo.size > MAX_PHOTO_SIZE:
        return JsonResponse({"detail": "La photo dépasse 5 Mo."}, status=400)

    if vehicule.kilometrage_photo:
        vehicule.kilometrage_photo.delete(save=False)
    vehicule.kilometrage_photo.save(photo.name, photo, save=True)
    return JsonResponse(_serialize_vehicule(vehicule, request))


@csrf_exempt
def dashboard_summary(request):
    if request.method != "GET":
        return JsonResponse({"detail": "Méthode non autorisée."}, status=405)

    authenticated = authenticate_bearer_token(request)
    if authenticated is None:
        return JsonResponse({"detail": "Jeton invalide."}, status=401)

    chauffeurs = Chauffeur.active_users()
    total_chauffeurs = chauffeurs.count()
    chauffeurs_disponibles = chauffeurs.filter(chauffeur__disponible=True).count()

    par_etat = {etat: 0 for etat in Vehicule.Etat.values}
    for row in Vehicule.objects.values("etat").annotate(total=Count("id")):
        par_etat[row["etat"]] = row["total"]
    total_vehicules = sum(par_etat.values())
    vehicules_disponibles = par_etat[Vehicule.Etat.DISPONIBLE]

    return JsonResponse(
        {
            "totalChauffeurs": total_chauffeurs,
            "chauffeursDisponibles": chauffeurs_disponibles,
            "chauffeursIndisponibles": total_chauffeurs - chauffeurs_disponibles,
            "totalVehicules": total_vehicules,
            "vehiculesDisponibles": vehicules_disponibles,
            "vehiculesIndisponibles": total_vehicules - vehicules_disponibles,
            "vehiculesParEtat": par_etat,
        }
    )
