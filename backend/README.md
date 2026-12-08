# PARCPILOT Backend

The Django project configuration lives in `config/`; each domain is a separate app directly under `backend/` (`accounts/`, `vehicules/`). The backend stays decoupled from `frontend/`.
The authentication routes implement the login-only contract; public registration is not provided.
The `vehicules/` app is scaffolded for the vehicle domain; its API endpoints are not implemented yet.

## Local setup

1. Add the variables from the repository `.env.example` to the existing `.env` (do not overwrite existing secrets). Set `DATABASE_URL` to a PostgreSQL connection URL and `DJANGO_SECRET_KEY` to a unique secret.
2. From the repository root, install the backend dependencies:

   ```powershell
   python -m pip install -r backend/requirements.txt
   ```

3. Run database migrations and create an administrator:

   ```powershell
   cd backend
   python manage.py migrate
   python manage.py createsuperuser
   python manage.py runserver 8080
   ```

4. Open `/admin/`, create a role, and assign that role to each user allowed to sign in.

The API is served on `http://127.0.0.1:8080/api/v1/auth/`:

- `POST login` accepts `{ "email": "...", "password": "..." }`.
- `POST logout` revokes the bearer token.
- `GET me` returns the authenticated user and role.

For a quick VS Code test, edit the email and password in `auth.http`, then select **Send Request** above the login request. The current-user request reuses the returned token automatically (requires the REST Client extension).

## API contract

All endpoints and response shapes must adhere strictly to `contracts/openapi.yaml`.

There is no public registration endpoint.

To create another domain app, run `python manage.py startapp <app_name>` from `backend/`.
