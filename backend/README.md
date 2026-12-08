# PARCPILOT Backend

The Django authentication API lives in `auth_system/` and stays decoupled from `frontend/`.
Its routes implement the login-only authentication contract; public registration is not provided.

## Local setup

1. Add the variables from the repository `.env.example` to the existing `.env` (do not overwrite existing secrets). Set `DATABASE_URL` to a PostgreSQL connection URL and `DJANGO_SECRET_KEY` to a unique secret.
2. From the repository root, install the backend dependencies:

   ```powershell
   python -m pip install -r backend/requirements.txt
   ```

3. Run database migrations and create an administrator:

   ```powershell
   cd backend/auth_system
   python manage.py migrate
   python manage.py createsuperuser
   python manage.py runserver 8080
   ```

4. Open `/admin/`, create a role, and assign that role to each user allowed to sign in.

The API is served on `http://127.0.0.1:8080/api/v1/auth/`:

- `POST login` accepts `{ "email": "...", "password": "..." }`.
- `POST logout` revokes the bearer token.
- `GET me` returns the authenticated user and role.

## API contract

All endpoints and response shapes must adhere strictly to `contracts/openapi.yaml`.

There is no public registration endpoint.
