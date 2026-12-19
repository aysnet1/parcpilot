from django.db import migrations


ROLE_NAMES = ("SUPER_ADMIN", "CHEF_DE_PARC", "CHAUFFEUR")


def create_roles(apps, schema_editor):
    Role = apps.get_model("accounts", "Role")
    for name in ROLE_NAMES:
        Role.objects.get_or_create(nom=name)


def delete_roles(apps, schema_editor):
    Role = apps.get_model("accounts", "Role")
    Role.objects.filter(nom__in=ROLE_NAMES, utilisateurs__isnull=True).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(create_roles, delete_roles),
    ]
