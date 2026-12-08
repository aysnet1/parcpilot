# PARCPILOT — Gestion de parc

PARCPILOT est un projet organisé pour permettre à plusieurs équipes Scrum de travailler en parallèle. Le frontend utilise Angular 22, Tailwind CSS 4 et des modules de fonctionnalités indépendants. L’application est en français par défaut et pourra aussi être utilisée en arabe et en anglais. Le backend Django est isolé du frontend et suit le contrat OpenAPI 3.1.

## Organisation du projet

```text  
parcpilot/
├── frontend/                   # Application Angular
│   └── src/app/
│       ├── core/               # Session, accès par rôle, langues et structure principale
│       ├── shared/             # Éléments d’interface partagés
│       └── features/           # Modules indépendants de l’application
│           ├── feature-registry.ts
│           ├── auth/           # Connexion (sans création de compte)
│           ├── dashboard/      # Tableau de bord (structure de base)
│           ├── chauffeurs/     # Gestion des chauffeurs (structure de base)
│           └── vehicules/      # Gestion des véhicules (structure de base)
├── backend/
│   ├── accounts/               # Authentification et utilisateurs
│   ├── vehicules/              # Gestion des véhicules
│   ├── config/                 # Configuration du projet Django
│   ├── contracts/openapi.yaml  # Contrat API partagé
│   └── requirements.txt       # Dépendances Python du backend
```

Le backend Django et ses instructions de démarrage sont décrits dans [backend/README.md](./backend/README.md).

## Lancer le frontend

Il faut avoir installé **Node.js `^22.22.3 || ^24.15.0`**.

```bash
cd frontend
npm install
npm start
```
