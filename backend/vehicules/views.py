from django.db.models import Q
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt

from accounts.auth import authenticate_bearer_token, read_json_body
from accounts.models import Role

from .models import Vehicule


WRITE_ROLES = {Role.SUPER_ADMIN, Role.CHEF_DE_PARC, "DIRECTEUR", "DIRECTEUR_LOGISTIQUE"}


def _serialize_vehicule(vehicule):
    return {
        "id": vehicule.pk,
        "matricule": vehicule.matricule,
        "marque": vehicule.marque,
        "modele": vehicule.modele,
        "date": vehicule.date,
        "disponible": vehicule.disponible,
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

    disponible = data.get("disponible")
    if not isinstance(disponible, bool):
        return None, JsonResponse({"detail": "Champ disponible invalide."}, status=400)

    text_fields["disponible"] = disponible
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

        return JsonResponse([_serialize_vehicule(v) for v in queryset], safe=False)

    if not _can_write(user):
        return JsonResponse({"detail": "Accès refusé."}, status=403)

    payload, error_response = _validate_vehicule_payload(read_json_body(request))
    if error_response is not None:
        return error_response

    if Vehicule.objects.filter(matricule__iexact=payload["matricule"]).exists():
        return JsonResponse({"detail": "Matricule déjà utilisé."}, status=409)

    vehicule = Vehicule.objects.create(**payload)
    return JsonResponse(_serialize_vehicule(vehicule), status=201)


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
        return JsonResponse(_serialize_vehicule(vehicule))

    if not _can_write(user):
        return JsonResponse({"detail": "Accès refusé."}, status=403)

    if request.method == "DELETE":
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
    return JsonResponse(_serialize_vehicule(vehicule))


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

    return JsonResponse({"disponible": vehicule.disponible})
