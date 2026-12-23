import accounts.models
import django.db.models.deletion
from django.conf import settings
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ('accounts', '0002_seed_roles'),
    ]

    operations = [
        migrations.CreateModel(
            name='Chauffeur',
            fields=[
                ('utilisateur', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, parent_link=True, primary_key=True, serialize=False, to=settings.AUTH_USER_MODEL)),
                ('cin', models.CharField(max_length=8, unique=True)),
                ('grade', models.CharField(blank=True, max_length=150)),
                ('fonction', models.CharField(blank=True, max_length=150)),
                ('disponible', models.BooleanField(default=True)),
            ],
            bases=('accounts.utilisateur',),
            managers=[
                ('objects', accounts.models.UtilisateurManager()),
            ],
        ),
    ]
